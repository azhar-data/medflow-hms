"use client";

import {
  Activity,
  ArrowRight,
  BedDouble,
  CalendarDays,
  FlaskConical,
  HeartPulse,
  Package,
  Plus,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import type {
  Appointment,
  ClinicSettings,
  Doctor,
  HospitalBed,
  Invoice,
  LabTestOrder,
  MedicineItem,
  NavTab,
  Patient,
} from "@/lib/types";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Card, StatCard } from "./ui/Card";

interface AdminDashboardProps {
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  beds: HospitalBed[];
  invoices: Invoice[];
  medicines: MedicineItem[];
  labOrders: LabTestOrder[];
  settings: ClinicSettings;
  onNavigate: (tab: NavTab) => void;
}

const formatPKR = (n: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(n);

const formatDateLabel = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
  });

const getInitials = (name: string) =>
  name
    .replace(/^Dr\.\s*/i, "")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/**
 * Enterprise Hospital Admin Dashboard fetched from PR #1 (feature/enterprise-admin-dashboard)
 * and aligned with the MedFlow HMS #0F766E design system.
 */
export default function AdminDashboard({
  doctors,
  patients,
  appointments,
  beds,
  invoices,
  medicines,
  labOrders,
  settings,
  onNavigate,
}: AdminDashboardProps) {
  const today = new Date().toISOString().slice(0, 10);
  const todayAppointments = appointments.filter((a) => a.date === today);
  const occupied = beds.filter((b) => b.status === "Occupied").length;
  const available = beds.filter((b) => b.status === "Available").length;
  const maintenance = beds.filter((b) => b.status === "Maintenance").length;
  const occupancy = beds.length
    ? Math.round((occupied / beds.length) * 100)
    : 0;

  const paid = invoices
    .filter((i) => i.status === "Paid")
    .reduce((sum, i) => sum + i.amount, 0);
  const pending = invoices
    .filter((i) => i.status === "Pending")
    .reduce((sum, i) => sum + i.amount, 0);

  const lowStock = medicines.filter((m) => m.stock <= m.reorderLevel);
  const pendingLabs = labOrders.filter((l) => l.status !== "Ready");
  const recent = [...appointments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const deptMap = doctors.reduce<Record<string, number>>((acc, d) => {
    acc[d.department] = (acc[d.department] || 0) + 1;
    return acc;
  }, {});
  const departments = Object.entries(deptMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const deptTotal = departments.reduce((sum, d) => sum + d[1], 0) || 1;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      label: d.toLocaleDateString("en", { weekday: "short" }),
      count: appointments.filter((a) => a.date === key).length,
    };
  });

  const max = Math.max(3, ...last7.map((d) => d.count));
  const points = last7
    .map((d, i) => `${28 + i * 64},${126 - (d.count / max) * 92}`)
    .join(" ");
  const area = `28,126 ${points} 412,126`;

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting & Quick Actions */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Hospital operations
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            {greeting}, Admin
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Here is what is happening at {settings.clinicName} today.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigate("patients")}
            icon={<Users className="w-4 h-4" />}
          >
            Patients
          </Button>
          <Button
            type="button"
            onClick={() => onNavigate("appointments")}
            icon={<Plus className="w-4 h-4" />}
          >
            Manage Appointments
          </Button>
        </div>
      </section>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Patients"
          value={patients.length.toLocaleString()}
          helper="Registered in clinical EMR"
          tone="teal"
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          label="Appointments Today"
          value={todayAppointments.length}
          helper="Scheduled for today"
          tone="green"
          icon={<CalendarDays className="w-5 h-5" />}
        />
        <StatCard
          label="Registered Doctors"
          value={doctors.length}
          helper="Active specialists on roster"
          tone="neutral"
          icon={<UserRound className="w-5 h-5" />}
        />
        <StatCard
          label="Bed Occupancy"
          value={`${occupancy}%`}
          helper={`${occupied} occupied out of ${beds.length} beds`}
          tone={occupancy > 80 ? "red" : "amber"}
          icon={<BedDouble className="w-5 h-5" />}
        />
      </section>

      {/* 7-Day Activity Chart & Financial Overview */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-[#0F172A]">
                Appointment Activity
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Daily appointments over the last 7 days
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("appointments")}
              className="text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1"
            >
              View schedule <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-4 flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
              Appointments
            </span>
            <span>Last 7 days</span>
          </div>

          <svg
            viewBox="0 0 440 160"
            className="mt-3 h-48 w-full"
            role="img"
            aria-label="Appointments in the last seven days"
          >
            {[34, 80, 126].map((y) => (
              <line
                key={y}
                x1="28"
                x2="412"
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 5"
              />
            ))}
            <defs>
              <linearGradient id="medflowArea" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#0F766E" stopOpacity=".22" />
                <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={area} fill="url(#medflowArea)" />
            <polyline
              points={points}
              fill="none"
              stroke="#0F766E"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {last7.map((d, i) => (
              <g key={d.key}>
                <circle
                  cx={28 + i * 64}
                  cy={126 - (d.count / max) * 92}
                  r="4.5"
                  fill="white"
                  stroke="#0F766E"
                  strokeWidth="2.5"
                />
                <text
                  x={28 + i * 64}
                  y="151"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  {d.label}
                </text>
              </g>
            ))}
          </svg>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  Financial Overview
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Invoice totals in hospital records
                </p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                <Wallet className="w-5 h-5" />
              </div>
            </div>

            <p className="mt-5 text-2xl font-bold text-[#0F172A]">
              {formatPKR(paid)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Paid revenue</p>

            <div className="mt-6 space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    Paid invoices
                  </span>
                  <strong className="text-[#0F172A]">{formatPKR(paid)}</strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{
                      width: `${paid + pending ? (paid / (paid + pending)) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    Pending payments
                  </span>
                  <strong className="text-[#0F172A]">
                    {formatPKR(pending)}
                  </strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{
                      width: `${paid + pending ? (pending / (paid + pending)) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("billing")}
            className="mt-6 text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1 self-start"
          >
            Open billing <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      </section>

      {/* Recent Appointments & Department Coverage */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="font-semibold text-[#0F172A]">
                Recent Appointments
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest entries in the appointment book
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("appointments")}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View all
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-[#0F766E] text-xs font-semibold shrink-0">
                          {getInitials(a.patientName)}
                        </div>
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {a.patientName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {a.specialty}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {a.doctorName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateLabel(a.date)} • {a.timeSlot}
                    </td>
                    <td className="px-6 py-3">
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
                    </td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-center text-sm text-slate-400"
                    >
                      No appointments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-[#0F172A]">
                  Department Coverage
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Specialists by department
                </p>
              </div>
              <Activity className="w-4 h-4 text-[#0F766E]" />
            </div>

            <div className="mt-5 space-y-4">
              {departments.map(([name, count]) => (
                <div key={name}>
                  <div className="mb-1.5 flex justify-between gap-3 text-xs">
                    <span className="truncate font-medium text-slate-700">
                      {name}
                    </span>
                    <strong className="text-[#0F172A]">
                      {count} doctor{count === 1 ? "" : "s"}
                    </strong>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0F766E]"
                      style={{ width: `${(count / deptTotal) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              {departments.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-400">
                  No department data yet.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("doctors")}
            className="mt-5 text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1 self-start"
          >
            Manage specialists <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      </section>

      {/* Bottom 3 Operational Cards: Bed Management, Pharmacy Alerts, Lab Queue */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-[#0F766E]" />
              <h3 className="font-semibold text-[#0F172A]">Bed Management</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("wards")}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Manage
            </button>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-[#0F172A]">
                {occupied}
                <span className="text-base font-medium text-slate-400">
                  /{beds.length}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">Beds occupied</p>
            </div>
            <div
              className="relative h-16 w-16 rounded-full"
              style={{
                background: `conic-gradient(#0F766E ${occupancy}%, #e2e8f0 0)`,
              }}
            >
              <div className="absolute inset-2 flex items-center justify-center rounded-full bg-white text-xs font-bold text-[#0F172A]">
                {occupancy}%
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-emerald-50 p-2">
              <strong className="text-emerald-700">{available}</strong>
              <p className="mt-0.5 text-emerald-700">Available</p>
            </div>
            <div className="rounded-lg bg-teal-50 p-2">
              <strong className="text-[#0F766E]">{occupied}</strong>
              <p className="mt-0.5 text-[#0F766E]">Occupied</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-2">
              <strong className="text-amber-700">{maintenance}</strong>
              <p className="mt-0.5 text-amber-700">Service</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-600" />
              <h3 className="font-semibold text-[#0F172A]">Pharmacy Alerts</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("pharmacy")}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Open
            </button>
          </div>
          <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3">
            <p className="text-base font-bold text-amber-800">
              {lowStock.length} low-stock items
            </p>
            <p className="text-xs text-amber-700">At or below reorder level</p>
          </div>
          <div className="mt-3 space-y-2">
            {lowStock.slice(0, 3).map((m) => (
              <div
                key={m.id}
                className="flex justify-between gap-3 border-b border-slate-100 py-2 last:border-0"
              >
                <span className="truncate text-xs text-slate-700">
                  {m.name}
                </span>
                <strong className="shrink-0 text-xs text-red-600">
                  {m.stock} left
                </strong>
              </div>
            ))}
            {lowStock.length === 0 && (
              <p className="py-4 text-center text-xs text-slate-400">
                All stock levels look healthy.
              </p>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#0F766E]" />
              <h3 className="font-semibold text-[#0F172A]">Laboratory Queue</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("pharmacy")}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View lab
            </button>
          </div>
          <div className="mt-4 rounded-lg bg-teal-50 border border-teal-200 p-3">
            <p className="text-base font-bold text-[#0F766E]">
              {pendingLabs.length} tests in progress
            </p>
            <p className="text-xs text-teal-700">Pending or processing</p>
          </div>
          <div className="mt-3 space-y-2">
            {pendingLabs.slice(0, 3).map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#0F172A]">
                    {l.testName}
                  </p>
                  <p className="text-[11px] text-slate-500">{l.patientName}</p>
                </div>
                <Badge
                  variant={l.status === "In Progress" ? "info" : "warning"}
                >
                  {l.status}
                </Badge>
              </div>
            ))}
            {pendingLabs.length === 0 && (
              <p className="py-4 text-center text-xs text-slate-400">
                No pending lab tests.
              </p>
            )}
          </div>
        </Card>
      </section>

      <div className="flex flex-col justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white p-2.5 text-[#0F766E] shadow-sm">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              Hospital operations at a glance
            </p>
            <p className="text-xs text-slate-600">
              All metrics reflect live MedFlow HMS records as you manage
              hospital data.
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {settings.clinicName}
        </span>
      </div>
    </div>
  );
}
