"use client";

import { useState } from "react";
import {
  Appointment,
  AppointmentStatus,
  ClinicSettings,
  Doctor,
  PaymentMethod,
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
  X,
  XCircle,
} from "lucide-react";

interface PatientPortalProps {
  doctors: Doctor[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  settings: ClinicSettings;
  onBookAppointment: (
    apt: Omit<Appointment, "id" | "status">,
    paymentMethod: PaymentMethod
  ) => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
}

export default function PatientPortal({
  doctors,
  appointments,
  prescriptions,
  settings,
  onBookAppointment,
  onUpdateStatus,
}: PatientPortalProps) {
  const [search, setSearch] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [aptFilter, setAptFilter] = useState<"All" | AppointmentStatus>("All");
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [previewRx, setPreviewRx] = useState<Prescription | null>(null);

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [date, setDate] = useState("2026-12-14");
  const [timeSlot, setTimeSlot] = useState("");
  const [reason, setReason] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [bookedToast, setBookedToast] = useState(false);

  const specialties = [
    "All",
    ...Array.from(new Set(doctors.map((d) => d.specialty))),
  ];

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(search.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(search.toLowerCase()) ||
      doc.department.toLowerCase().includes(search.toLowerCase());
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
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoctor || !patientName.trim() || !patientPhone.trim()) return;

    onBookAppointment(
      {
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
      paymentMethod
    );

    setBookingDoctor(null);
    setPatientName("");
    setPatientPhone("");
    setReason("");
    setBookedToast(true);
    setTimeout(() => setBookedToast(false), 3500);
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white p-6 sm:p-8 shadow-xl shadow-blue-700/15">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-blue-50 border border-white/20 mb-3">
              {settings.clinicName} • Multi-Specialty Care
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Book Your Specialist Appointment in Seconds
            </h1>
            <p className="mt-2 text-blue-100 text-sm sm:text-base">
              {settings.tagline}. Browse board-certified specialists, pick a
              time slot, and access digital prescriptions anytime.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3.5 text-center">
              <p className="text-xl font-extrabold text-white">
                {doctors.length}
              </p>
              <p className="text-[11px] text-blue-100 mt-0.5">Specialists</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3.5 text-center">
              <p className="text-xl font-extrabold text-white">24/7</p>
              <p className="text-[11px] text-blue-100 mt-0.5">ER & ICU</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3.5 text-center">
              <p className="text-xl font-extrabold text-white">100%</p>
              <p className="text-[11px] text-blue-100 mt-0.5">Digital Rx</p>
            </div>
          </div>
        </div>
      </section>

      {bookedToast && (
        <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-sm font-medium shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          Appointment booked & invoice generated! Check your upcoming visits
          below.
        </div>
      )}

      {/* Search & Filter */}
      <section className="space-y-5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search doctor, specialty or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {specialties.map((spec) => (
              <button
                key={spec}
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  selectedSpecialty === spec
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {/* Doctors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {filteredDoctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_32px_-8px_rgba(37,99,235,0.16)] hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl ${doc.avatarColor} text-white font-bold flex items-center justify-center text-base shadow-sm ring-4 ring-slate-50`}
                  >
                    {doc.name
                      .replace("Dr. ", "")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/70 px-2.5 py-1 rounded-lg">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {doc.rating}
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-slate-900 text-base flex items-center gap-1.5">
                  <span>{doc.name}</span>
                  <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                </h3>
                <p className="text-xs font-semibold text-blue-600">
                  {doc.specialty}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {doc.qualification}
                </p>

                <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                  <span>{doc.experienceYears} yrs exp</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {doc.patientsCount.toLocaleString()}+
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {doc.availableDays.map((day) => (
                    <span
                      key={day}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    Consultation Fee
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    Rs. {doc.fee.toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={() => handleOpenBooking(doc)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition"
                >
                  Book Slot
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Appointments & Prescriptions */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              Appointments ({filteredAppointments.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Scheduled", "Completed", "Cancelled"] as const).map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setAptFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                      aptFilter === st
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {filteredAppointments.length === 0 && (
              <p className="text-xs text-slate-400 py-8 text-center">
                No appointments match this filter.
              </p>
            )}
            {filteredAppointments.map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-100 transition"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {apt.doctorName}{" "}
                    <span className="text-xs text-slate-500 font-normal">
                      ({apt.specialty})
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium">
                      Patient: {apt.patientName}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="w-3.5 h-3.5" /> {apt.date} at{" "}
                      {apt.timeSlot}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      apt.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                        : apt.status === "Cancelled"
                        ? "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                        : "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20"
                    }`}
                  >
                    {apt.status}
                  </span>
                  {apt.status === "Scheduled" && (
                    <button
                      onClick={() => onUpdateStatus(apt.id, "Cancelled")}
                      title="Cancel Appointment"
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-blue-600" />
            Digital Prescriptions ({prescriptions.length})
          </h2>
          <div className="space-y-3">
            {prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-bold text-sm text-slate-900 block">
                      {rx.diagnosis}
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Patient:{" "}
                      <span className="font-medium text-slate-700">
                        {rx.patientName}
                      </span>{" "}
                      • {rx.doctorName} • {rx.date}
                    </p>
                  </div>
                  <button
                    onClick={() => setPreviewRx(rx)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Rx
                  </button>
                </div>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pt-1">
                  {rx.medications.map((med, idx) => (
                    <li key={idx}>{med}</li>
                  ))}
                </ul>
                {rx.notes && (
                  <p className="text-xs text-blue-800 bg-blue-50 border border-blue-100 px-3 py-2 rounded-lg">
                    <span className="font-semibold">Advice:</span> {rx.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {bookingDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  Book Appointment
                </h3>
                <p className="text-xs text-slate-500">
                  {bookingDoctor.name} • {bookingDoctor.specialty} (Rs.{" "}
                  {bookingDoctor.fee.toLocaleString()})
                </p>
              </div>
              <button
                onClick={() => setBookingDoctor(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Full Name
                </label>
                <input
                  required
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Zainab Tariq"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    <option value="Cash">Cash at Clinic</option>
                    <option value="Card">Debit / Credit Card</option>
                    <option value="Online">Online Transfer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    {bookingDoctor.slots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Visit
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief symptoms or checkup details..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition"
              >
                Confirm Booking (Rs. {bookingDoctor.fee.toLocaleString()})
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Prescription Preview Modal */}
      {previewRx && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">
                  {settings.clinicName}
                </h3>
                <p className="text-xs text-slate-500">
                  {settings.address} • {settings.phone}
                </p>
              </div>
              <button
                onClick={() => setPreviewRx(null)}
                className="no-print p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div>
                <span className="text-slate-400 block">Patient</span>
                <span className="font-bold text-slate-900">
                  {previewRx.patientName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Prescribed By</span>
                <span className="font-bold text-slate-900">
                  {previewRx.doctorName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Date</span>
                <span className="font-medium text-slate-700">
                  {previewRx.date}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Rx ID</span>
                <span className="font-medium text-slate-700">
                  {previewRx.id.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Diagnosis
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {previewRx.diagnosis}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Medications (Rx)
              </p>
              <ul className="list-disc list-inside text-sm text-slate-700 space-y-1.5">
                {previewRx.medications.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>

            {previewRx.notes && (
              <div className="text-xs bg-blue-50 border border-blue-100 text-blue-900 p-3 rounded-xl">
                <span className="font-bold">Doctor Notes:</span>{" "}
                {previewRx.notes}
              </div>
            )}

            <div className="no-print flex gap-2 pt-2">
              <button
                onClick={() => setPreviewRx(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Prescription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
