import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { NextResponse } from "next/server";
import { query, transaction, insert, type Connection } from "./db";
import { ApiError } from "./http";
import type { Role } from "../lib/types";

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );
export const SESSION_COOKIE = "medflow_session";
const lifetime = 8 * 60 * 60;
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  doctorId: string | null;
  patientId: string | null;
}
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt);
  return `scrypt:${salt}:${key.toString("hex")}`;
}
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [algorithm, salt, encoded] = stored.split(":");
  if (algorithm !== "scrypt" || !salt || !encoded) return false;
  const key = await derive(password, salt);
  const expected = Buffer.from(encoded, "hex");
  return key.length === expected.length && timingSafeEqual(key, expected);
}
export function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export function sessionToken(request: Request): string | undefined {
  return request.headers
    .get("cookie")
    ?.split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
}
export async function requireUser(request: Request): Promise<SessionUser> {
  const token = sessionToken(request);
  if (!token || !/^[a-f0-9]{64}$/.test(token))
    throw new ApiError(401, "Please sign in to continue.");
  const user = (
    await query<SessionUser>(
      `SELECT u.id,u.email,u.name,u.role,u."doctorId",u."patientId"
    FROM sessions s JOIN users u ON u.id=s."userId"
    LEFT JOIN doctors d ON d.id=u."doctorId"
    WHERE s."tokenHash"=$1 AND s."expiresAt">now() AND u.active=true
    AND (u.role<>'doctor' OR d.active=true)`,
      [digest(token)],
    )
  ).rows[0];
  if (!user)
    throw new ApiError(401, "Your session has expired. Please sign in again.");
  return user;
}
export function requireRole(user: SessionUser, ...roles: Role[]) {
  if (!roles.includes(user.role))
    throw new ApiError(
      403,
      "You do not have permission to perform this action.",
    );
}
export async function audit(
  tx: Connection,
  actorId: string | null,
  action: string,
  entityId?: string,
  requestId?: string,
) {
  await insert(tx, "audit_events", {
    id: randomUUID(),
    actorId,
    action,
    entityId,
    requestId,
  });
}
export async function rateLimit(key: string, limit: number, seconds = 900) {
  const result = (
    await query<{ count: number }>(
      `INSERT INTO rate_limits (key,count,"resetAt") VALUES ($1,1,now()+($2 * interval '1 second'))
    ON CONFLICT (key) DO UPDATE SET count=CASE WHEN rate_limits."resetAt"<now() THEN 1 ELSE rate_limits.count+1 END,
    "resetAt"=CASE WHEN rate_limits."resetAt"<now() THEN now()+($2 * interval '1 second') ELSE rate_limits."resetAt" END RETURNING count`,
      [key, seconds],
    )
  ).rows[0];
  if (result.count > limit)
    throw new ApiError(429, "Too many requests. Please try again later.");
}
export async function signIn(
  email: string,
  password: string,
  requestId: string,
  previousToken?: string,
) {
  // Account limits persist across workers; raw email addresses are not rate-limit keys.
  await rateLimit(`login:${digest(email)}`, 10);
  await rateLimit("login:global", 300);
  const user = (
    await query<SessionUser & { passwordHash: string; active: boolean }>(
      `SELECT id,email,name,role,"doctorId","patientId","passwordHash",active FROM users WHERE email=$1`,
      [email],
    )
  ).rows[0];
  // Derive a key on missing accounts too, avoiding the trivial fast-path timing leak.
  const fallback = "scrypt:00000000000000000000000000000000:" + "00".repeat(64);
  const valid = await verifyPassword(password, user?.passwordHash || fallback);
  if (!user || !user.active || !valid)
    throw new ApiError(401, "Email or password is incorrect.");
  if (
    user.role === "doctor" &&
    !(
      await query("SELECT id FROM doctors WHERE id=$1 AND active=true", [
        user.doctorId,
      ])
    ).rows.length
  )
    throw new ApiError(401, "Email or password is incorrect.");
  const token = randomBytes(32).toString("hex");
  await transaction(async (tx) => {
    await tx.query('DELETE FROM sessions WHERE "expiresAt"<now()');
    if (previousToken)
      await tx.query('DELETE FROM sessions WHERE "tokenHash"=$1', [
        digest(previousToken),
      ]);
    await insert(tx, "sessions", {
      tokenHash: digest(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + lifetime * 1000),
    });
    await audit(tx, user.id, "auth.login", user.id, requestId);
  });
  const { passwordHash: _hash, active: _active, ...safeUser } = user;
  void _hash;
  void _active;
  return { token, user: safeUser };
}
export function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAge = lifetime,
) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure:
      process.env.NODE_ENV === "production" ||
      process.env.COOKIE_SECURE === "true",
  });
  return response;
}
