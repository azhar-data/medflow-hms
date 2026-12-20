import { NextResponse } from "next/server";
import { z } from "zod";
import { route, assertOrigin, jsonBody } from "@/server/http";
import { requireUser, rateLimit } from "@/server/auth";
import { loadWorkspace } from "@/server/bootstrap";
import type { NavTab } from "@/lib/types";
export const runtime = "nodejs";
// Deterministic hospital helper. No patient data is sent to an AI provider.
export const POST = route(async (request) => {
  assertOrigin(request);
  const user = await requireUser(request);
  await rateLimit("chat:" + user.id, 30, 60);
  const { message } = z
    .object({ message: z.string().trim().min(1).max(1000) })
    .parse(await jsonBody(request));
  const data = await loadWorkspace(user);
  const msg = message.toLowerCase();
  let reply =
    "I can help you find specialists, view your appointments, or locate hospital contact details. For symptoms or treatment, please speak with a clinician.";
  let actionTab: NavTab = user.role === "doctor" ? "appointments" : "overview";
  let actionLabel = "Open workspace";
  if (/appointment|schedule|queue/.test(msg)) {
    reply = `You have access to ${data.appointments.filter((a) => a.status === "Scheduled").length} scheduled appointments.`;
    actionTab = user.role === "patient" ? "overview" : "appointments";
    actionLabel = "View appointments";
  } else if (/bill|invoice|payment/.test(msg) && user.role !== "doctor") {
    reply = `There are ${data.invoices.filter((i) => i.status === "Pending").length} pending invoices in your workspace. Contact the billing desk to confirm payments.`;
    actionTab = "billing";
    actionLabel = "View invoices";
  } else if (/bed|ward|icu/.test(msg) && user.role === "admin") {
    reply = `${data.beds.filter((b) => b.status === "Available").length} beds are currently available.`;
    actionTab = "wards";
    actionLabel = "View wards";
  } else if (
    /pharmacy|stock|medicine|lab/.test(msg) &&
    user.role !== "patient"
  ) {
    reply = `${data.medicines.filter((m) => Number(m.stock) <= Number(m.reorderLevel)).length} medicines are at or below reorder level.`;
    actionTab = "pharmacy";
    actionLabel = "View pharmacy and lab";
  } else if (/contact|address|hour|location/.test(msg)) {
    const s = data.settings as {
      clinicName: string;
      address: string;
      phone: string;
      workingHours: string;
    };
    reply = `${s.clinicName}\n${s.address}\n${s.phone}\n${s.workingHours}`;
  }
  return NextResponse.json({ reply, actionTab, actionLabel });
});
