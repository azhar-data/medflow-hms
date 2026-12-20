import { NextResponse } from "next/server";
import { route } from "@/server/http";
import { requireUser, requireRole } from "@/server/auth";
import { query } from "@/server/db";
export const runtime = "nodejs";
export const GET = route(async (request) => {
  const user = await requireUser(request);
  requireRole(user, "admin");
  return NextResponse.json({
    events: (
      await query(
        'SELECT a.id,a.action,a."entityId",a."createdAt",u.name AS actor FROM audit_events a LEFT JOIN users u ON u.id=a."actorId" ORDER BY a."createdAt" DESC LIMIT 100',
      )
    ).rows,
  });
});
