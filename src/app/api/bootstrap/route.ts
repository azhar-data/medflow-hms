import { NextResponse } from "next/server";
import { route } from "@/server/http";
import { requireUser, rateLimit } from "@/server/auth";
import { loadWorkspace } from "@/server/bootstrap";
export const runtime = "nodejs";
export const GET = route(async (request) => {
  const user = await requireUser(request);
  await rateLimit("read:" + user.id, 180, 60);
  return NextResponse.json(await loadWorkspace(user));
});
