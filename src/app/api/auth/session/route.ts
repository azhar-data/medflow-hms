import { NextResponse } from "next/server";
import { route } from "@/server/http";
import { requireUser } from "@/server/auth";
export const runtime = "nodejs";
export const GET = route(async (request) =>
  NextResponse.json({ user: await requireUser(request) }),
);
