import { NextResponse } from "next/server";
import { route, assertOrigin, jsonBody } from "@/server/http";
import { requireUser, rateLimit } from "@/server/auth";
import { performAction } from "@/server/actions";
export const runtime = "nodejs";
export const POST = route(async (request, requestId) => {
  assertOrigin(request);
  const user = await requireUser(request);
  await rateLimit("write:" + user.id, 120, 60);
  return NextResponse.json({
    result: await performAction(user, await jsonBody(request), requestId),
  });
});
