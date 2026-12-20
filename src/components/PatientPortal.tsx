"use client";

import { useState } from "react";
import {
  Appointment,
  AppointmentStatus,
  ClinicSettings,
  Doctor,
  PaymentMethod,
  Patient,
  Prescription,
} from "@/lib/types";
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Printer,
  Search,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Card, CardHeader } from "./ui/Card";
import { Column, DataTable } from "./ui/DataTable";
import { Input, Select, Textarea } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface PatientPortalProps {
  doctors: Doctor[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  settings: ClinicSettings;
  patients: Patient[];
  currentPatientId?: string | null;
  onBookAppointment: (
    apt: Omit<Appointment, "id" | "status">,
    paymentMethod: PaymentMethod,
  ) => Promise<boolean>;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
}

/**
 * Patient Portal screen: browse specialists, book slots with validation,
 * manage scheduled visits in a sortable table, and print prescriptions.
 */
export default function PatientPortal({
  doctors,
  appointments,
  prescriptions,
  settings,
  patients,
  currentPatientId,
  onBookAppointment,
  onUpdateStatus,
}: PatientPortalProps) {
  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [aptFilter, setAptFilter] = useState<"All" | AppointmentStatus>("All");
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [previewRx, setPreviewRx] = useState<Prescription | null>(null);

  const [selectedPatientId, setSelectedPatientId] = useState(
    currentPatientId || patients[0]?.id || "",
  );
  const selectedPatient = patients.find((p) => p.id === selectedPatientId);
  const patientName = selectedPatient?.name || "";
  const patientPhone = selectedPatient?.phone || "";
  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" }),
  );
  const [timeSlot, setTimeSlot] = useState("");
  const [reason, setReason] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [bookedToast, setBookedToast] = useState(false);

  const specialties = [
    "All",
    ...Array.from(new Set(doctors.map((d) => d.specialty))),
  ];

  const filteredDoctors = doctors.filter((doc) => {
    const q = search.toLowerCase();
    const matchesSearch =
      doc.name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q) ||
      doc.department.toLowerCase().includes(q);
    const matchesSpec =
      selectedSpecialty === "All" || doc.specialty === selectedSpecialty;
    return matchesSearch && matchesSpec;
  });

  const filteredAppointments =
    aptFilter === "All"
      ? appointments
      : appointments.filter((a) => a.status === aptFilter);

  const handleOpenBooking = (doc: Doctor) => {
    setBookingDoctor(doc);
    setTimeSlot(doc.slots[0] || "10:00 AM");
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor) return;

    const nextErrors: Record<string, string> = {};
    if (!patientName.trim() || patientName.trim().length < 2) {
      nextErrors.patientName = "Please enter the patient's full name.";
    }
    if (!patientPhone.trim() || patientPhone.trim().length < 7) {
      nextErrors.patientPhone = "Please enter a valid contact phone number.";
    }
    if (!date) {
      nextErrors.date = "Please choose an appointment date.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const saved = await onBookAppointment(
      {
        patientId: selectedPatientId,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        doctorId: bookingDoctor.id,
        doctorName: bookingDoctor.name,
        specialty: bookingDoctor.specialty,
        date,
        timeSlot,
        reason: reason.trim() || "General Consultation",
        fee: bookingDoctor.fee,
      },
      paymentMethod,
    );
    if (!saved) return;

    setBookingDoctor(null);
    setReason("");
    setErrors({});
    setBookedToast(true);
    setTimeout(() => setBookedToast(false), 4000);
  };

  const appointmentColumns: Column<Appointment>[] = [
    {
      key: "doctor",
      header: "Specialist",
      sortValue: (a) => a.doctorName,
      render: (a) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{a.doctorName}</p>
          <p className="text-xs text-slate-500">{a.specialty}</p>
        </div>
      ),
    },
    {
      key: "patient",
      header: "Patient",
      sortValue: (a) => a.patientName,
      render: (a) => <span className="text-slate-700">{a.patientName}</span>,
    },
    {
      key: "date",
      header: "Schedule",
      sortValue: (a) => a.date,
      render: (a) => (
        <span className="text-xs text-slate-600 inline-flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {a.date} • {a.timeSlot}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (a) => a.status,
      render: (a) => (
        <Badge
          variant={
            a.status === "Completed"
              ? "success"
              : a.status === "Cancelled"
                ? "critical"
                : "info"
          }
        >
          {a.status}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      render: (a) =>
        a.status === "Scheduled" ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onUpdateStatus(a.id, "Cancelled")}
            className="text-red-600 hover:bg-red-50"
            icon={<XCircle className="w-3.5 h-3.5" />}
          >
            Cancel
          </Button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clinical Header Banner */}
      <div className="rounded-xl bg-[#0F766E] text-white p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">
            {settings.clinicName}
          </p>
          <h2 className="text-2xl font-bold tracking-tight mt-1">
            Find a Specialist & Book Your Visit
          </h2>
          <p className="text-sm text-teal-50 mt-1.5">
            {settings.tagline}. Instant slot booking and printable digital
            prescriptions.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-center">
            <p className="text-lg font-bold">{doctors.length}</p>
            <p className="text-[11px] text-teal-100">Specialists</p>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-center">
            <p className="text-lg font-bold">24/7</p>
            <p className="text-[11px] text-teal-100">ER & ICU</p>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-center">
            <p className="text-lg font-bold">{prescriptions.length}</p>
            <p className="text-[11px] text-teal-100">Digital Rx</p>
          </div>
        </div>
      </div>

      {bookedToast && (
        <div
          role="status"
          className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          Appointment booked and consultation invoice generated.
        </div>
      )}

      {/* Search & Specialty Filter Bar */}
      <Card className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search specialist, department, or condition..."
            aria-label="Search specialists"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSelectedSpecialty(spec)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                selectedSpecialty === spec
                  ? "bg-[#0F766E] text-white border-[#0F766E]"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </Card>

      {/* Specialists Grid */}
      {filteredDoctors.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No specialists match &ldquo;{search}&rdquo;
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search or selecting &ldquo;All&rdquo; specialties.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {filteredDoctors.map((doc) => (
            <Card
              key={doc.id}
              className="p-5 flex flex-col justify-between hover:border-teal-300 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-lg bg-teal-50 text-[#0F766E] border border-teal-200 font-bold flex items-center justify-center text-sm">
                    {doc.name
                      .replace("Dr. ", "")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <Badge variant="warning">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-1" />
                    {doc.rating}
                  </Badge>
                </div>

                <h3 className="mt-4 font-semibold text-[#0F172A] text-sm flex items-center gap-1.5">
                  <span>{doc.name}</span>
                  <BadgeCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                </h3>
                <p className="text-xs font-medium text-[#0F766E]">
                  {doc.specialty}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {doc.qualification}
                </p>

                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <span>{doc.experienceYears} yrs exp</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {doc.patientsCount.toLocaleString()} patients
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {doc.availableDays.map((day) => (
                    <span
                      key={day}
                      className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-slate-500 block">
                    Consultation
                  </span>
                  <span className="font-bold text-[#0F172A] text-sm">
                    Rs. {doc.fee.toLocaleString()}
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleOpenBooking(doc)}
                >
                  Book Slot
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Appointments Table & Digital Prescriptions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <DataTable
            data={filteredAppointments}
            columns={appointmentColumns}
            rowKey={(a) => a.id}
            pageSize={4}
            searchPlaceholder="Search appointments..."
            searchFilter={(a, q) =>
              a.doctorName.toLowerCase().includes(q) ||
              a.patientName.toLowerCase().includes(q)
            }
            filtersSlot={
              <div className="flex flex-wrap gap-1.5">
                {(["All", "Scheduled", "Completed", "Cancelled"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAptFilter(st)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                        aptFilter === st
                          ? "bg-[#0F766E] text-white border-[#0F766E]"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {st}
                    </button>
                  ),
                )}
              </div>
            }
            emptyTitle="No appointments found"
            emptyDescription="Book a specialist above to create an appointment."
          />
        </div>

        <Card>
          <CardHeader
            title={`Digital Prescriptions (${prescriptions.length})`}
            subtitle="Printable outpatient Rx records"
          />
          <div className="p-4 space-y-3">
            {prescriptions.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No prescriptions issued yet.
              </p>
            ) : (
              prescriptions.map((rx) => (
                <div
                  key={rx.id}
                  className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#0F172A]">
                        {rx.diagnosis}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {rx.patientName} • {rx.doctorName}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewRx(rx)}
                      icon={<Printer className="w-3.5 h-3.5" />}
                    >
                      Print
                    </Button>
                  </div>
                  <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                    {rx.medications.map((med, idx) => (
                      <li key={idx}>{med}</li>
                    ))}
                  </ul>
                  {rx.notes && (
                    <p className="text-xs text-[#0F766E] bg-teal-50 border border-teal-100 px-2.5 py-1.5 rounded-lg">
                      Note: {rx.notes}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Booking Modal */}
      <Modal
        open={Boolean(bookingDoctor)}
        onClose={() => setBookingDoctor(null)}
        title="Book Appointment"
        subtitle={
          bookingDoctor
            ? `${bookingDoctor.name} • ${bookingDoctor.specialty} (Rs. ${bookingDoctor.fee.toLocaleString()})`
            : undefined
        }
      >
        {bookingDoctor && (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Select
              label="Patient"
              required
              disabled={!!currentPatientId}
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              error={errors.patientName}
            >
              <option value="">Choose a registered patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.phone}
                </option>
              ))}
            </Select>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                type="tel"
                required
                value={patientPhone}
                readOnly
                error={errors.patientPhone}
                placeholder="+92 300 0000000"
              />
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as PaymentMethod)
                }
              >
                <option value="Cash">Cash at Clinic</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Online">Online Transfer</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Visit Date"
                type="date"
                min={new Date().toLocaleDateString("en-CA", {
                  timeZone: "Asia/Karachi",
                })}
                required
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors({ ...errors, date: "" });
                }}
                error={errors.date}
              />
              <Select
                label="Time Slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                {bookingDoctor.slots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>
            </div>

            <p className="text-[11px] text-slate-500">
              Available days: {bookingDoctor.availableDays.join(", ")}. Payment
              is confirmed separately by the billing desk.
            </p>
            <Textarea
              label="Reason for Visit"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Brief symptoms or checkup details..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBookingDoctor(null)}
              >
                Cancel
              </Button>
              <Button type="submit" icon={<Calendar className="w-4 h-4" />}>
                Confirm (Rs. {bookingDoctor.fee.toLocaleString()})
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Printable Prescription Modal */}
      <Modal
        open={Boolean(previewRx)}
        onClose={() => setPreviewRx(null)}
        title={settings.clinicName}
        subtitle={`${settings.address} • ${settings.phone}`}
        maxWidth="lg"
      >
        {previewRx && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8FAFC] p-4 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-500 block">Patient</span>
                <span className="font-semibold text-[#0F172A]">
                  {previewRx.patientName}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Prescribed By</span>
                <span className="font-semibold text-[#0F172A]">
                  {previewRx.doctorName}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Date</span>
                <span className="font-medium text-slate-700">
                  {previewRx.date}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Rx ID</span>
                <span className="font-medium text-slate-700">
                  {previewRx.id.toUpperCase()}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] mb-1">
                Diagnosis
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">
                {previewRx.diagnosis}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E] mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                Medications
              </p>
              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                {previewRx.medications.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            {previewRx.notes && (
              <div className="text-xs bg-teal-50 border border-teal-200 text-[#0F766E] p-3 rounded-lg">
                <strong>Advice:</strong> {previewRx.notes}
              </div>
            )}

            <div className="no-print flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPreviewRx(null)}
              >
                Close
              </Button>
              <Button
                type="button"
                onClick={() => window.print()}
                icon={<Printer className="w-4 h-4" />}
              >
                Print Prescription
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
