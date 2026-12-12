import { NextResponse } from "next/server";
import {
  Appointment,
  ClinicSettings,
  Doctor,
  HospitalBed,
  Invoice,
  MedicineItem,
  NavTab,
} from "@/lib/types";

interface ChatPayload {
  message: string;
  context?: {
    doctors?: Doctor[];
    beds?: HospitalBed[];
    medicines?: MedicineItem[];
    appointments?: Appointment[];
    invoices?: Invoice[];
    settings?: ClinicSettings;
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatPayload;
    const msg = (body.message || "").trim().toLowerCase();
    const ctx = body.context || {};

    const doctors = ctx.doctors || [];
    const beds = ctx.beds || [];
    const medicines = ctx.medicines || [];
    const appointments = ctx.appointments || [];
    const invoices = ctx.invoices || [];
    const settings = ctx.settings;

    let reply = "";
    let actionTab: NavTab | undefined;
    let actionLabel: string | undefined;

    // 1. Symptom / Specialist Matching
    const specialtyRules: { keywords: string[]; specialty: string }[] = [
      { keywords: ["heart", "chest", "bp", "cardio", "ecg"], specialty: "Cardiologist" },
      { keywords: ["skin", "rash", "acne", "allergy", "derma"], specialty: "Dermatologist" },
      { keywords: ["knee", "bone", "joint", "fracture", "back", "ortho"], specialty: "Orthopedic Surgeon" },
      { keywords: ["headache", "migraine", "nerve", "brain", "neuro"], specialty: "Neurologist" },
      { keywords: ["child", "baby", "kid", "pediatric", "growth"], specialty: "Pediatrician" },
      { keywords: ["pregnancy", "maternity", "gyne", "women"], specialty: "Gynecologist" },
      { keywords: ["emergency", "trauma", "accident", "urgent"], specialty: "Emergency Physician" },
      { keywords: ["fever", "flu", "cold", "cough", "general"], specialty: "General Physician" },
    ];

    const matchedRule = specialtyRules.find((r) =>
      r.keywords.some((k) => msg.includes(k))
    );

    if (matchedRule) {
      const doc = doctors.find((d) => d.specialty === matchedRule.specialty);
      if (doc) {
        reply = `Based on your query, I recommend **${doc.name}** (${doc.specialty}, ${doc.department}).\n• Consultation Fee: Rs. ${doc.fee.toLocaleString()}\n• Available Days: ${doc.availableDays.join(", ")}\n• Open Slots: ${doc.slots.join(", ")}`;
        actionTab = "overview";
        actionLabel = `Book ${doc.name}`;
      }
    } else if (msg.includes("bed") || msg.includes("icu") || msg.includes("ward")) {
      const freeBeds = beds.filter((b) => b.status === "Available");
      const icuFree = freeBeds.filter((b) => b.wardName.includes("Intensive")).length;
      const erFree = freeBeds.filter((b) => b.wardName.includes("Emergency")).length;
      reply = `**Live Bed Availability:**\n• Total Available Beds: **${freeBeds.length} / ${beds.length}**\n• ICU Beds Free: **${icuFree}**\n• Emergency Trauma Bays Free: **${erFree}**\nYou can admit or discharge patients directly from Wards & Bed Control.`;
      actionTab = "wards";
      actionLabel = "Open Wards & Beds";
    } else if (msg.includes("stock") || msg.includes("medicine") || msg.includes("pharmacy") || msg.includes("lab")) {
      const lowMeds = medicines.filter((m) => m.stock <= m.reorderLevel);
      reply = lowMeds.length > 0
        ? `**Pharmacy Low-Stock Alert (${lowMeds.length} items):**\n${lowMeds.map((m) => `• ${m.name}: **${m.stock} units** (reorder at ${m.reorderLevel})`).join("\n")}`
        : `All **${medicines.length}** pharmacy medicines are currently well stocked!`;
      actionTab = "pharmacy";
      actionLabel = "Open Pharmacy & Lab";
    } else if (msg.includes("bill") || msg.includes("invoice") || msg.includes("revenue") || msg.includes("payment")) {
      const pending = invoices.filter((i) => i.status === "Pending");
      const pendingSum = pending.reduce((s, i) => s + i.amount, 0);
      const paidSum = invoices
        .filter((i) => i.status === "Paid")
        .reduce((s, i) => s + i.amount, 0);
      reply = `**Hospital Billing Summary:**\n• Collected Revenue: **Rs. ${paidSum.toLocaleString()}**\n• Pending Invoices: **${pending.length}** totaling **Rs. ${pendingSum.toLocaleString()}**`;
      actionTab = "billing";
      actionLabel = "Open Billing & Invoices";
    } else if (msg.includes("appointment") || msg.includes("schedule") || msg.includes("queue")) {
      const scheduled = appointments.filter((a) => a.status === "Scheduled");
      reply = `There are currently **${scheduled.length} scheduled appointments** in the hospital queue (${appointments.length} total).`;
      actionTab = "appointments";
      actionLabel = "View Doctor Schedule";
    } else if (msg.includes("hour") || msg.includes("time") || msg.includes("address") || msg.includes("location") || msg.includes("contact")) {
      reply = `**${settings?.clinicName || "MedFlow General Hospital"}**\n• Hours: ${settings?.workingHours || "24/7 Emergency"}\n• Address: ${settings?.address || "Lahore"}\n• Phone: ${settings?.phone || "+92 42 35761234"}`;
    } else {
      reply = `I'm the **MedFlow Hospital Assistant**. I can help you with:\n• Finding a specialist (e.g., *"I have chest pain"* or *"skin rash"*)\n• Checking **ICU & Ward beds**\n• Checking **Pharmacy low stock**\n• Viewing **Appointments & Pending Invoices**\n\nTry asking one of the quick questions below!`;
    }

    return NextResponse.json({ reply, actionTab, actionLabel });
  } catch {
    return NextResponse.json(
      { error: "Unable to process chat request" },
      { status: 400 }
    );
  }
}
