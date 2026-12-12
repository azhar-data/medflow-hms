"use client";

import { useState } from "react";
import { BedStatus, Doctor, HospitalBed, Patient } from "@/lib/types";
import {
  Activity,
  BedDouble,
  CheckCircle2,
  LogOut,
  UserPlus,
  Wrench,
} from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Card, StatCard } from "./ui/Card";
import { Input, Select } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface WardsBedsPortalProps {
  beds: HospitalBed[];
  doctors: Doctor[];
  patients: Patient[];
  onAdmitPatient: (
    bedId: string,
    patientName: string,
    doctorName: string
  ) => void;
  onDischargePatient: (bedId: string) => void;
  onToggleMaintenance: (bedId: string) => void;
}

/**
 * Wards, ICU & Bed Management screen with ward and status filters,
 * visual bed grid, and validated patient admission modal.
 */
export default function WardsBedsPortal({
  beds,
  doctors,
  patients,
  onAdmitPatient,
  onDischargePatient,
  onToggleMaintenance,
}: WardsBedsPortalProps) {
  const [wardFilter, setWardFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | BedStatus>("All");
  const [admitBed, setAdmitBed] = useState<HospitalBed | null>(null);
  const [patientName, setPatientName] = useState(patients[0]?.name || "");
  const [doctorName, setDoctorName] = useState(doctors[0]?.name || "");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const wards = ["All", ...Array.from(new Set(beds.map((b) => b.wardName)))];
  const filteredBeds = beds.filter((b) => {
    const matchWard = wardFilter === "All" || b.wardName === wardFilter;
    const matchStatus = statusFilter === "All" || b.status === statusFilter;
    return matchWard && matchStatus;
  });

  const occupiedCount = beds.filter((b) => b.status === "Occupied").length;
  const availableCount = beds.filter((b) => b.status === "Available").length;
  const occupancyRate =
    beds.length > 0 ? Math.round((occupiedCount / beds.length) * 100) : 0;

  const handleConfirmAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitBed) return;
    if (!patientName.trim() || patientName.trim().length < 2) {
      setError("Please enter or select a valid patient name.");
      return;
    }
    onAdmitPatient(admitBed.id, patientName.trim(), doctorName);
    setToast(`Patient ${patientName.trim()} admitted to ${admitBed.bedNumber}.`);
    setTimeout(() => setToast(""), 3500);
    setError("");
    setAdmitBed(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Hospital Beds"
          value={beds.length}
          tone="neutral"
          icon={<BedDouble className="w-5 h-5" />}
        />
        <StatCard
          label="Available Beds"
          value={availableCount}
          tone="green"
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          label="Occupied Beds"
          value={occupiedCount}
          tone="red"
          icon={<Activity className="w-5 h-5" />}
        />
        <StatCard
          label="Occupancy Rate"
          value={`${occupancyRate}%`}
          tone={occupancyRate > 80 ? "red" : "teal"}
          icon={<BedDouble className="w-5 h-5" />}
        />
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {toast}
        </div>
      )}

      {/* Ward & Status Filters */}
      <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {wards.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWardFilter(w)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                wardFilter === w
                  ? "bg-[#0F766E] text-white border-[#0F766E]"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <Select
          aria-label="Filter by bed status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "All" | BedStatus)}
          className="w-full lg:w-44 text-xs"
        >
          <option value="All">All Bed Statuses</option>
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Maintenance">Maintenance</option>
        </Select>
      </Card>

      {/* Bed Grid or Empty State */}
      {filteredBeds.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No beds match these filters
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Select &ldquo;All&rdquo; wards or statuses to view every bed.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredBeds.map((bed) => (
            <Card
              key={bed.id}
              className={`p-5 flex flex-col justify-between ${
                bed.status === "Occupied"
                  ? "border-red-200 bg-red-50/20"
                  : bed.status === "Maintenance"
                  ? "border-amber-200 bg-amber-50/20"
                  : "border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-base text-[#0F172A]">
                    {bed.bedNumber}
                  </span>
                  <Badge
                    variant={
                      bed.status === "Occupied"
                        ? "critical"
                        : bed.status === "Maintenance"
                        ? "warning"
                        : "success"
                    }
                  >
                    {bed.status}
                  </Badge>
                </div>

                <p className="text-xs font-semibold text-[#0F766E] mt-1">
                  {bed.wardName}
                </p>
                <p className="text-xs text-slate-500">
                  {bed.department} • Rs. {bed.dailyRate.toLocaleString()}/day
                </p>

                {bed.status === "Occupied" && (
                  <div className="mt-3 p-3 rounded-lg bg-white border border-red-100 text-xs space-y-1">
                    <p className="font-semibold text-[#0F172A]">
                      Patient: {bed.patientName}
                    </p>
                    <p className="text-slate-600">{bed.assignedDoctor}</p>
                    <p className="text-[11px] text-slate-400">
                      Admitted: {bed.admittedDate}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                {bed.status === "Available" && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setAdmitBed(bed);
                        setError("");
                      }}
                      icon={<UserPlus className="w-3.5 h-3.5" />}
                    >
                      Admit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onToggleMaintenance(bed.id)}
                      title="Toggle Maintenance"
                      aria-label={`Mark ${bed.bedNumber} maintenance`}
                      icon={<Wrench className="w-3.5 h-3.5" />}
                    />
                  </>
                )}

                {bed.status === "Occupied" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => onDischargePatient(bed.id)}
                    icon={<LogOut className="w-3.5 h-3.5" />}
                  >
                    Discharge Patient
                  </Button>
                )}

                {bed.status === "Maintenance" && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => onToggleMaintenance(bed.id)}
                  >
                    Mark Available
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Admit Patient Modal */}
      <Modal
        open={Boolean(admitBed)}
        onClose={() => setAdmitBed(null)}
        title={
          admitBed ? `Admit Patient to ${admitBed.bedNumber}` : "Admit Patient"
        }
        subtitle={
          admitBed
            ? `${admitBed.wardName} • Rs. ${admitBed.dailyRate.toLocaleString()}/day`
            : undefined
        }
      >
        <form onSubmit={handleConfirmAdmit} noValidate className="space-y-4">
          <Input
            label="Patient Name"
            required
            list="hospital-patients-list"
            value={patientName}
            onChange={(e) => {
              setPatientName(e.target.value);
              setError("");
            }}
            error={error}
            helperText="Type a name or pick an existing patient."
          />
          <datalist id="hospital-patients-list">
            {patients.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
          </datalist>

          <Select
            label="Attending Doctor"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </Select>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAdmitBed(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Confirm Admission</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
