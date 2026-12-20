import { NextResponse } from "next/server";
import { route, assertOrigin, jsonBody } from "@/server/http";
import { requireUser, requireRole, rateLimit } from "@/server/auth";
import { query, transaction } from "@/server/db";
import { createAccount } from "@/server/bootstrap";
export const runtime = "nodejs";
export const GET = route(async (request) => {
  const user = await requireUser(request);
  requireRole(user, "admin");
  return NextResponse.json({
    users: (
      await query(
        'SELECT id,email,name,role,active,"doctorId","patientId","createdAt" FROM users ORDER BY "createdAt" DESC',
      )
    ).rows,
  });
});
export const POST = route(async (request, requestId) => {
  assertOrigin(request);
  const user = await requireUser(request);
  requireRole(user, "admin");
  await rateLimit("users:" + user.id, 20, 60);
  const body = await jsonBody(request);
  return NextResponse.json(
    {
      user: await transaction((tx) =>
        createAccount(tx, body, user.id, requestId),
      ),
    },
    { status: 201 },
  );
});
