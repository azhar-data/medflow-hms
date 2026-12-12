"use client";

import { useState } from "react";
import { Doctor, HospitalBed, Patient } from "@/lib/types";
import {
  Activity,
  BedDouble,
  CheckCircle2,
  LogOut,
  UserPlus,
  Wrench,
  X,
} from "lucide-react";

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

export default function WardsBedsPortal({
  beds,
  doctors,
  patients,
  onAdmitPatient,
  onDischargePatient,
  onToggleMaintenance,
}: WardsBedsPortalProps) {
  const [wardFilter, setWardFilter] = useState("All");
  const [admitBed, setAdmitBed] = useState<HospitalBed | null>(null);
  const [patientName, setPatientName] = useState(patients[0]?.name || "");
  const [doctorName, setDoctorName] = useState(doctors[0]?.name || "");

  const wards = ["All", ...Array.from(new Set(beds.map((b) => b.wardName)))];
  const filteredBeds =
    wardFilter === "All" ? beds : beds.filter((b) => b.wardName === wardFilter);

  const occupiedCount = beds.filter((b) => b.status === "Occupied").length;
  const availableCount = beds.filter((b) => b.status === "Available").length;
  const occupancyRate =
    beds.length > 0 ? Math.round((occupiedCount / beds.length) * 100) : 0;

  const handleConfirmAdmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admitBed || !patientName.trim()) return;
    onAdmitPatient(admitBed.id, patientName.trim(), doctorName);
    setAdmitBed(null);
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">
              Total Hospital Beds
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {beds.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <BedDouble className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-600">
              Available Beds
            </span>
            <p className="text-2xl font-extrabold text-emerald-900 mt-1">
              {availableCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-rose-600">
              Occupied Beds
            </span>
            <p className="text-2xl font-extrabold text-rose-900 mt-1">
              {occupiedCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-600">
              Occupancy Rate
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {occupancyRate}%
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
            ICU/ER
          </div>
        </div>
      </div>

      {/* Ward Filter Chips */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap gap-2">
        {wards.map((w) => (
          <button
            key={w}
            onClick={() => setWardFilter(w)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              wardFilter === w
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      {/* Bed Control Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredBeds.map((bed) => (
          <div
            key={bed.id}
            className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between transition ${
              bed.status === "Occupied"
                ? "bg-rose-50/40 border-rose-200"
                : bed.status === "Maintenance"
                ? "bg-amber-50/40 border-amber-200"
                : "bg-white border-slate-200/80 hover:border-blue-200"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-base text-slate-900">
                  {bed.bedNumber}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    bed.status === "Occupied"
                      ? "bg-rose-100 text-rose-700"
                      : bed.status === "Maintenance"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {bed.status}
                </span>
              </div>

              <p className="text-xs font-semibold text-blue-600 mt-1">
                {bed.wardName}
              </p>
              <p className="text-[11px] text-slate-500">
                {bed.department} • Rs. {bed.dailyRate.toLocaleString()}/day
              </p>

              {bed.status === "Occupied" && (
                <div className="mt-3 p-3 rounded-xl bg-white border border-rose-100 text-xs space-y-1">
                  <p className="font-bold text-slate-900">
                    Patient: {bed.patientName}
                  </p>
                  <p className="text-slate-500">{bed.assignedDoctor}</p>
                  <p className="text-[11px] text-slate-400">
                    Admitted: {bed.admittedDate}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center gap-2">
              {bed.status === "Available" && (
                <>
                  <button
                    onClick={() => setAdmitBed(bed)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Admit
                  </button>
                  <button
                    onClick={() => onToggleMaintenance(bed.id)}
                    title="Set Maintenance"
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              {bed.status === "Occupied" && (
                <button
                  onClick={() => onDischargePatient(bed.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Discharge Patient
                </button>
              )}

              {bed.status === "Maintenance" && (
                <button
                  onClick={() => onToggleMaintenance(bed.id)}
                  className="flex-1 py-2 rounded-xl border border-amber-300 bg-amber-100/70 hover:bg-amber-200/70 text-amber-900 text-xs font-semibold transition"
                >
                  Mark Available
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Admit Patient Modal */}
      {admitBed && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  Admit Patient to {admitBed.bedNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  {admitBed.wardName} • Rs.{" "}
                  {admitBed.dailyRate.toLocaleString()}/day
                </p>
              </div>
              <button
                onClick={() => setAdmitBed(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmAdmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Name
                </label>
                <input
                  required
                  type="text"
                  list="hospital-patients-list"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
                <datalist id="hospital-patients-list">
                  {patients.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attending Doctor
                </label>
                <select
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
              >
                Confirm Admission & Generate Ward Invoice
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
