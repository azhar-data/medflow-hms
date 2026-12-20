import { NextResponse } from "next/server";
import { z } from "zod";
import { route, assertOrigin, jsonBody, ApiError } from "@/server/http";
import {
  requireUser,
  rateLimit,
  verifyPassword,
  hashPassword,
  audit,
  setSessionCookie,
} from "@/server/auth";
import { transaction } from "@/server/db";
export const runtime = "nodejs";
export const POST = route(async (request, requestId) => {
  assertOrigin(request);
  const user = await requireUser(request);
  await rateLimit("password:" + user.id, 5);
  const input = z
    .object({
      currentPassword: z.string().min(1).max(128),
      newPassword: z.string().min(12).max(128),
    })
    .strict()
    .parse(await jsonBody(request));
  await transaction(async (tx) => {
    const record = (
      await tx.query<{ passwordHash: string }>(
        'SELECT "passwordHash" FROM users WHERE id=$1 FOR UPDATE',
        [user.id],
      )
    ).rows[0];
    if (!(await verifyPassword(input.currentPassword, record.passwordHash)))
      throw new ApiError(400, "Your current password is incorrect.");
    await tx.query('UPDATE users SET "passwordHash"=$2 WHERE id=$1', [
      user.id,
      await hashPassword(input.newPassword),
    ]);
    await tx.query('DELETE FROM sessions WHERE "userId"=$1', [user.id]);
    await audit(tx, user.id, "auth.password_changed", user.id, requestId);
  });
  return setSessionCookie(NextResponse.json({ success: true }), "", 0);
});
