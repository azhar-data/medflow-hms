import { NextResponse } from "next/server";
import { route, assertOrigin } from "@/server/http";
import {
  requireUser,
  sessionToken,
  digest,
  audit,
  setSessionCookie,
} from "@/server/auth";
import { transaction } from "@/server/db";
export const runtime = "nodejs";
export const POST = route(async (request, requestId) => {
  assertOrigin(request);
  const user = await requireUser(request);
  await transaction(async (tx) => {
    await tx.query('DELETE FROM sessions WHERE "tokenHash"=$1', [
      digest(sessionToken(request)!),
    ]);
    await audit(tx, user.id, "auth.logout", user.id, requestId);
  });
  return setSessionCookie(NextResponse.json({ success: true }), "", 0);
});
