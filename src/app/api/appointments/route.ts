import { NextResponse } from "next/server";
import { z } from "zod";
import { route, assertOrigin, jsonBody } from "@/server/http";
import { requireUser, rateLimit } from "@/server/auth";
import { query } from "@/server/db";
import { performAction } from "@/server/actions";
export const runtime = "nodejs";
export const GET = route(async (request) => {
  const user = await requireUser(request);
  await rateLimit("read:" + user.id, 180, 60);
  const params = new URL(request.url).searchParams;
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(100000)
    .parse(params.get("page") || 1);
  const pageSize = z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .parse(params.get("pageSize") || 25);
  const filter =
    user.role === "admin"
      ? ""
      : user.role === "doctor"
        ? 'WHERE "doctorId"=$1'
        : 'WHERE "patientId"=$1';
  const values: unknown[] =
    user.role === "admin"
      ? []
      : [user.role === "doctor" ? user.doctorId : user.patientId];
  const count = Number(
    (
      await query<{ count: string }>(
        `SELECT count(*) FROM appointments ${filter}`,
        values,
      )
    ).rows[0].count,
  );
  const appointments = (
    await query(
      `SELECT * FROM appointments ${filter} ORDER BY date DESC,id LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, pageSize, (page - 1) * pageSize],
    )
  ).rows;
  return NextResponse.json({ appointments, count, page, pageSize });
});
export const POST = route(async (request, requestId) => {
  assertOrigin(request);
  const user = await requireUser(request);
  await rateLimit("write:" + user.id, 120, 60);
  const body = z
    .object({
      paymentMethod: z.enum(["Cash", "Card", "Online"]).default("Cash"),
    })
    .passthrough()
    .parse(await jsonBody(request));
  return NextResponse.json(
    {
      appointment: await performAction(
        user,
        {
          action: "bookAppointment",
          data: body,
          paymentMethod: body.paymentMethod,
        },
        requestId,
      ),
    },
    { status: 201 },
  );
});
