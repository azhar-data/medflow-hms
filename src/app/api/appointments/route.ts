import { NextResponse } from "next/server";
import { INITIAL_APPOINTMENTS } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    appointments: INITIAL_APPOINTMENTS,
    count: INITIAL_APPOINTMENTS.length,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.patientName || !body.doctorId || !body.date) {
      return NextResponse.json(
        { error: "Missing required fields: patientName, doctorId, date" },
        { status: 400 }
      );
    }

    const created = {
      id: `apt-${Date.now()}`,
      status: "Scheduled",
      ...body,
    };

    return NextResponse.json({ appointment: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }
}
