"use client";

import { useState } from "react";
import { Appointment, Doctor } from "@/lib/types";
import {
  BarChart3,
  CalendarCheck,
  DollarSign,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface AdminPortalProps {
  doctors: Doctor[];
  appointments: Appointment[];
  onAddDoctor: (
    doc: Omit<Doctor, "id" | "rating" | "avatarColor" | "patientsCount">
  ) => void;
  onRemoveDoctor: (id: string) => void;
}

export default function AdminPortal({
  doctors,
  appointments,
  onAddDoctor,
  onRemoveDoctor,
}: AdminPortalProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("General Physician");
  const [qualification, setQualification] = useState("MBBS, FCPS");
  const [experienceYears, setExperienceYears] = useState("5");
  const [fee, setFee] = useState("2500");

  const handleCreateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddDoctor({
      name: name.trim().startsWith("Dr.") ? name.trim() : `Dr. ${name.trim()}`,
      specialty,
      department: specialty,
      qualification: qualification.trim() || "MBBS",
      experienceYears: Number(experienceYears) || 5,
      fee: Number(fee) || 2000,
      availableDays: ["Mon", "Wed", "Fri"],
      slots: ["09:00 AM", "11:00 AM", "03:00 PM"],
    });
    setName("");
    setShowAddModal(false);
  };

  const totalRevenue = appointments
    .filter((a) => a.status !== "Cancelled")
    .reduce((sum, a) => sum + a.fee, 0);

  const completedCount = appointments.filter(
    (a) => a.status === "Completed"
  ).length;
  const scheduledCount = appointments.filter(
    (a) => a.status === "Scheduled"
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.status === "Cancelled"
  ).length;

  const completionRate =
    appointments.length > 0
      ? Math.round((completedCount / appointments.length) * 100)
      : 0;

  const specialtyCounts = doctors.map((doc) => {
    const docApts = appointments.filter((a) => a.doctorId === doc.id);
    const rev = docApts
      .filter((a) => a.status !== "Cancelled")
      .reduce((s, a) => s + a.fee, 0);
    return {
      id: doc.id,
      name: doc.specialty,
      doctor: doc.name,
      count: docApts.length,
      revenue: rev,
    };
  });

  const maxCount = Math.max(...specialtyCounts.map((s) => s.count), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Hospital Command & Revenue Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time overview of hospital revenue, specialist utilization, and
            appointment metrics.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Specialist
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>OPD Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            Rs. {totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Appointments</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {appointments.length}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Active Specialists</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {doctors.length}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Completion Rate</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {completionRate}%
          </p>
        </div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900 text-sm">
            Specialist Workload & Revenue
          </h2>
          <div className="space-y-4">
            {specialtyCounts.map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {item.doctor}{" "}
                    <span className="text-slate-400 font-normal">
                      ({item.name})
                    </span>
                  </span>
                  <span className="font-bold text-slate-900">
                    {item.count} visits • Rs. {item.revenue.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all"
                    style={{ width: `${(item.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900 text-sm">
            Appointment Breakdown
          </h2>
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-800">
                Completed Visits
              </span>
              <span className="text-base font-extrabold text-emerald-900">
                {completedCount}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-800">
                Scheduled Queue
              </span>
              <span className="text-base font-extrabold text-blue-900">
                {scheduledCount}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-800">
                Cancelled
              </span>
              <span className="text-base font-extrabold text-rose-900">
                {cancelledCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Doctor Roster Management */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-sm">
            Registered Hospital Specialists ({doctors.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Doctor</th>
                <th className="py-3 px-4">Specialty</th>
                <th className="py-3 px-4">Experience</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">Available Days</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {doctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {doc.name}
                    <span className="block text-[11px] font-normal text-slate-400">
                      {doc.qualification}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-blue-600">
                    {doc.specialty}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {doc.experienceYears} years
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 text-xs">
                    Rs. {doc.fee.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500">
                    {doc.availableDays.join(", ")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onRemoveDoctor(doc.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                      title="Remove doctor"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                Add New Specialist
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateDoctor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Doctor Name
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Kamran Ali"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Specialty
                  </label>
                  <input
                    required
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Qualification
                  </label>
                  <input
                    required
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Experience (Years)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Consultation Fee (Rs.)
                  </label>
                  <input
                    required
                    type="number"
                    min="500"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
              >
                Save Specialist
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
