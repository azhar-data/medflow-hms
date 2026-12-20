import { z } from "zod";

const text = z.string().trim().min(1).max(200);
const note = z.string().trim().max(4000);
const id = z.string().min(1).max(80);
const money = z.number().finite().min(0).max(10000000).multipleOf(0.01);
const day = z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(value + "T12:00:00Z");
    return (
      !Number.isNaN(parsed.valueOf()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Choose a valid date.");
export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((v) => v.toLowerCase()),
    password: z.string().min(1).max(128),
  })
  .strict();
export const settingsSchema = z.object({
  clinicName: text,
  tagline: text,
  phone: text,
  email: z.string().trim().email().max(254),
  address: text,
  workingHours: text,
});
export const userSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((v) => v.toLowerCase()),
    name: text,
    password: z.string().min(12, "Use at least 12 characters.").max(128),
    role: z.enum(["admin", "doctor", "patient"]),
    doctorId: id.nullish(),
    patientId: id.nullish(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (
      (v.role === "doctor") !== !!v.doctorId ||
      (v.role === "patient") !== !!v.patientId
    )
      ctx.addIssue({
        code: "custom",
        message: "Link the account to its matching doctor or patient record.",
      });
  });
export const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("addDoctor"),
    data: z.object({
      name: text,
      specialty: text,
      department: text,
      qualification: text,
      experienceYears: z.number().int().min(0).max(80),
      fee: money,
      availableDays: z.array(day).min(1).max(7),
      slots: z
        .array(z.string().regex(/^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/))
        .min(1)
        .max(48),
    }),
  }),
  z.object({ action: z.literal("removeDoctor"), id }),
  z.object({
    action: z.literal("addPatient"),
    data: z.object({
      name: text,
      phone: z.string().trim().min(7).max(30),
      age: z.number().int().min(0).max(130),
      gender: z.enum(["Male", "Female", "Other"]),
      bloodGroup: z.enum([
        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-",
        "Unknown",
      ]),
      allergies: note,
      lastVisit: dateSchema,
    }),
  }),
  z.object({
    action: z.literal("bookAppointment"),
    data: z.object({
      patientId: id.optional(),
      doctorId: id,
      patientName: text.optional(),
      patientPhone: text.optional(),
      date: dateSchema,
      timeSlot: text,
      reason: note,
    }),
    paymentMethod: z.enum(["Cash", "Card", "Online"]),
  }),
  z.object({
    action: z.literal("updateStatus"),
    id,
    status: z.enum(["Scheduled", "Completed", "Cancelled"]),
  }),
  z.object({
    action: z.literal("addPrescription"),
    data: z.object({
      appointmentId: id,
      diagnosis: z.string().trim().min(1).max(2000),
      medications: z.array(z.string().trim().min(1).max(500)).min(1).max(30),
      notes: note,
    }),
  }),
  z.object({ action: z.literal("markPaid"), id }),
  z.object({
    action: z.literal("admitPatient"),
    bedId: id,
    patientId: id,
    doctorId: id,
  }),
  z.object({ action: z.literal("dischargePatient"), bedId: id }),
  z.object({ action: z.literal("toggleMaintenance"), bedId: id }),
  z.object({
    action: z.literal("updateStock"),
    id,
    delta: z
      .number()
      .int()
      .min(-100000)
      .max(100000)
      .refine((v) => v !== 0),
  }),
  z.object({
    action: z.literal("addMedicine"),
    data: z.object({
      name: text,
      category: text,
      stock: z.number().int().min(0).max(1000000),
      reorderLevel: z.number().int().min(0).max(1000000),
      unitPrice: money,
    }),
  }),
  z.object({
    action: z.literal("updateLabStatus"),
    id,
    status: z.enum(["Pending", "In Progress", "Ready"]),
  }),
  z.object({
    action: z.literal("addLabOrder"),
    data: z.object({
      patientId: id,
      doctorId: id,
      testName: text,
      department: text,
      date: dateSchema,
      cost: money,
    }),
  }),
  z.object({ action: z.literal("saveSettings"), data: settingsSchema }),
]);
export type Action = z.infer<typeof actionSchema>;
