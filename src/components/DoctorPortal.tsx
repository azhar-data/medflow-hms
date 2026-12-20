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
  XCircle,
} from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { StatCard } from "./ui/Card";
import { Column, DataTable } from "./ui/DataTable";
import { Input, Textarea } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface DoctorPortalProps {
  doctors: Doctor[];
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onAddPrescription: (rx: Omit<Prescription, "id">) => Promise<boolean>;
}

/**
 * Doctor Schedule screen with queue KPI cards, sortable/paginated
 * appointment table, and validated digital prescription modal.
 */
export default function DoctorPortal({
  doctors,
  appointments,
  onUpdateStatus,
  onAddPrescription,
}: DoctorPortalProps) {
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>(
    "All",
  );
  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [medicationsText, setMedicationsText] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState("");

  const filteredByControls = appointments.filter((a) => {
    const matchDoc =
      selectedDoctorId === "all" || a.doctorId === selectedDoctorId;
    const matchStatus = statusFilter === "All" || a.status === statusFilter;
    return matchDoc && matchStatus;
  });

  const scheduledCount = appointments.filter(
    (a) => a.status === "Scheduled",
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === "Completed",
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === "Cancelled",
  ).length;

  const handleIssueRx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxTarget) return;

    const nextErrors: Record<string, string> = {};
    if (!diagnosis.trim()) {
      nextErrors.diagnosis = "Please enter the clinical diagnosis.";
    }
    if (!medicationsText.trim()) {
      nextErrors.medications = "Enter at least one prescribed medication.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const meds = medicationsText
      .split("\n")
      .map((m) => m.trim())
      .filter(Boolean);

    const saved = await onAddPrescription({
      appointmentId: rxTarget.id,
      patientName: rxTarget.patientName,
      doctorName: rxTarget.doctorName,
      date: rxTarget.date,
      diagnosis: diagnosis.trim(),
      medications: meds,
      notes: notes.trim(),
    });
    if (!saved) return;

    setSuccessMsg(`Prescription issued for ${rxTarget.patientName}.`);
    setTimeout(() => setSuccessMsg(""), 3500);
    setRxTarget(null);
    setDiagnosis("");
    setMedicationsText("");
    setNotes("");
    setErrors({});
  };

  const columns: Column<Appointment>[] = [
    {
      key: "patient",
      header: "Patient",
      sortValue: (a) => a.patientName,
      render: (a) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{a.patientName}</p>
          <p className="text-xs text-slate-500">{a.patientPhone}</p>
        </div>
      ),
    },
    {
      key: "doctor",
      header: "Doctor",
      sortValue: (a) => a.doctorName,
      render: (a) => (
        <div>
          <p className="font-medium text-[#0F766E] text-xs">{a.doctorName}</p>
          <p className="text-xs text-slate-500 truncate max-w-[200px]">
            {a.reason}
          </p>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Date & Slot",
      sortValue: (a) => a.date,
      render: (a) => (
        <span className="text-xs text-slate-600 inline-flex items-center gap-1 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {a.date} • {a.timeSlot}
        </span>
      ),
    },
    {
      key: "fee",
      header: "Fee",
      sortValue: (a) => a.fee,
      render: (a) => (
        <span className="font-semibold text-[#0F172A] text-xs">
          Rs. {a.fee.toLocaleString()}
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
      key: "actions",
      header: "Actions",
      align: "right",
      render: (a) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button
            type="button"
            size="sm"
            disabled={
              a.status === "Cancelled" ||
              a.date >
                new Date().toLocaleDateString("en-CA", {
                  timeZone: "Asia/Karachi",
                })
            }
            onClick={() => {
              setRxTarget(a);
              setErrors({});
            }}
            icon={<ClipboardPlus className="w-3.5 h-3.5" />}
          >
            Write Rx
          </Button>
          {a.status === "Scheduled" &&
            a.date <=
              new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Karachi",
              }) && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onUpdateStatus(a.id, "Completed")}
                icon={<CheckCircle className="w-3.5 h-3.5" />}
              >
                Complete
              </Button>
            )}
          {a.status === "Scheduled" && (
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
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Queue KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Queue"
          value={appointments.length}
          tone="neutral"
          icon={<CalendarCheck className="w-5 h-5" />}
        />
        <StatCard
          label="Scheduled"
          value={scheduledCount}
          tone="teal"
          icon={<Clock className="w-5 h-5" />}
        />
        <StatCard
          label="Completed"
          value={completedCount}
          tone="green"
          icon={<CheckCircle className="w-5 h-5" />}
        />
        <StatCard
          label="Cancelled"
          value={cancelledCount}
          tone="red"
          icon={<XCircle className="w-5 h-5" />}
        />
      </div>

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium"
        >
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Sortable, Filterable Schedule Table */}
      <DataTable
        data={filteredByControls}
        columns={columns}
        rowKey={(a) => a.id}
        pageSize={6}
        searchPlaceholder="Search patient or visit reason..."
        searchFilter={(a, q) =>
          a.patientName.toLowerCase().includes(q) ||
          a.reason.toLowerCase().includes(q) ||
          a.doctorName.toLowerCase().includes(q)
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              aria-label="Filter by doctor"
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
            >
              <option value="all">All Doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            {(["All", "Scheduled", "Completed", "Cancelled"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    statusFilter === st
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
        emptyTitle="No appointments in queue"
        emptyDescription="Try switching doctor or status filters."
      />

      {/* Digital Prescription Modal */}
      <Modal
        open={Boolean(rxTarget)}
        onClose={() => setRxTarget(null)}
        title="Issue Digital Prescription"
        subtitle={
          rxTarget
            ? `Patient: ${rxTarget.patientName} • ${rxTarget.doctorName}`
            : undefined
        }
      >
        <form onSubmit={handleIssueRx} noValidate className="space-y-4">
          <Input
            label="Clinical Diagnosis"
            required
            value={diagnosis}
            onChange={(e) => {
              setDiagnosis(e.target.value);
              setErrors({ ...errors, diagnosis: "" });
            }}
            error={errors.diagnosis}
            placeholder="e.g. Seasonal Allergic Rhinitis"
          />

          <Textarea
            label="Medications (one per line)"
            required
            rows={3}
            value={medicationsText}
            onChange={(e) => {
              setMedicationsText(e.target.value);
              setErrors({ ...errors, medications: "" });
            }}
            error={errors.medications}
            placeholder={
              "Montelukast 10mg — 1 tab at night\nParacetamol 500mg — SOS"
            }
          />

          <Input
            label="Doctor Notes / Follow-up"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Follow up in 7 days"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRxTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save & Mark Completed</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
