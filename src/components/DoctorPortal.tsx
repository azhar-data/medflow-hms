"use client";

import { useState } from "react";
import {
  Appointment,
  AppointmentStatus,
  Doctor,
  Prescription,
} from "@/lib/types";
import {
  CalendarCheck,
  CheckCircle,
  ClipboardPlus,
  Clock,
  Search,
  XCircle,
} from "lucide-react";

interface DoctorPortalProps {
  doctors: Doctor[];
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onAddPrescription: (rx: Omit<Prescription, "id">) => void;
}

export default function DoctorPortal({
  doctors,
  appointments,
  onUpdateStatus,
  onAddPrescription,
}: DoctorPortalProps) {
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>(
    "All"
  );
  const [search, setSearch] = useState("");
  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [medicationsText, setMedicationsText] = useState("");
  const [notes, setNotes] = useState("");

  const visibleAppointments = appointments.filter((a) => {
    const matchDoc =
      selectedDoctorId === "all" || a.doctorId === selectedDoctorId;
    const matchStatus = statusFilter === "All" || a.status === statusFilter;
    const matchSearch =
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.reason.toLowerCase().includes(search.toLowerCase());
    return matchDoc && matchStatus && matchSearch;
  });

  const scheduledCount = appointments.filter(
    (a) => a.status === "Scheduled"
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === "Completed"
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === "Cancelled"
  ).length;

  const handleIssueRx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxTarget || !diagnosis.trim()) return;

    const meds = medicationsText
      .split("\n")
      .map((m) => m.trim())
      .filter(Boolean);

    onAddPrescription({
      appointmentId: rxTarget.id,
      patientName: rxTarget.patientName,
      doctorName: rxTarget.doctorName,
      date: rxTarget.date,
      diagnosis: diagnosis.trim(),
      medications: meds.length > 0 ? meds : ["As directed by physician"],
      notes: notes.trim(),
    });

    onUpdateStatus(rxTarget.id, "Completed");
    setRxTarget(null);
    setDiagnosis("");
    setMedicationsText("");
    setNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Queue Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-500">
            Total Queue
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {appointments.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold text-blue-600">Scheduled</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {scheduledCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold text-emerald-600">
            Completed
          </span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {completedCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-xs font-semibold text-rose-600">Cancelled</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {cancelledCount}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patient or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
            />
          </div>

          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
          >
            <option value="all">All Doctors</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", "Scheduled", "Completed", "Cancelled"] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  statusFilter === st
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      {/* Appointment Queue */}
      <div className="grid grid-cols-1 gap-3.5">
        {visibleAppointments.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
            <CalendarCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No appointments match the selected filters.
          </div>
        )}
        {visibleAppointments.map((apt) => (
          <div
            key={apt.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-blue-200 transition"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 font-bold flex items-center justify-center text-sm shrink-0">
                {apt.patientName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {apt.patientName}
                  </span>
                  <span className="text-xs text-slate-400">
                    {apt.patientPhone}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      apt.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                        : apt.status === "Cancelled"
                        ? "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                        : "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20"
                    }`}
                  >
                    {apt.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-blue-700">
                    {apt.doctorName}
                  </span>{" "}
                  • {apt.reason}
                </p>
                <p className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {apt.date} at {apt.timeSlot}
                  </span>
                  <span>•</span>
                  <span className="font-medium text-slate-700">
                    Rs. {apt.fee.toLocaleString()}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setRxTarget(apt)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition shadow-sm"
              >
                <ClipboardPlus className="w-4 h-4" />
                Write Rx
              </button>
              {apt.status !== "Completed" && (
                <button
                  onClick={() => onUpdateStatus(apt.id, "Completed")}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition"
                >
                  <CheckCircle className="w-4 h-4" />
                  Complete
                </button>
              )}
              {apt.status === "Scheduled" && (
                <button
                  onClick={() => onUpdateStatus(apt.id, "Cancelled")}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Prescription Modal */}
      {rxTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-lg text-slate-900">
              Issue Digital Prescription
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Patient: {rxTarget.patientName} • {rxTarget.doctorName}
            </p>

            <form onSubmit={handleIssueRx} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Diagnosis
                </label>
                <input
                  required
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Seasonal Allergic Rhinitis"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Medications (one per line)
                </label>
                <textarea
                  required
                  rows={3}
                  value={medicationsText}
                  onChange={(e) => setMedicationsText(e.target.value)}
                  placeholder={
                    "Montelukast 10mg — 1 tab at night\nParacetamol 500mg — SOS"
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Doctor Notes / Follow-up
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Follow up in 7 days"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRxTarget(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  Save & Complete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
