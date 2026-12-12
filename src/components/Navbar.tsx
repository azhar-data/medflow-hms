"use client";

import { useState } from "react";
import { Appointment, Invoice, NavTab, Role } from "@/lib/types";
import {
  Bell,
  CalendarClock,
  Menu,
  Receipt,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";

interface NavbarProps {
  role: Role;
  setRole: (role: Role) => void;
  activeTab: NavTab;
  onOpenMobileMenu: () => void;
  appointments: Appointment[];
  invoices: Invoice[];
}

const ROLES: { id: Role; label: string; icon: React.ReactNode }[] = [
  { id: "patient", label: "Patient", icon: <User className="w-3.5 h-3.5" /> },
  {
    id: "doctor",
    label: "Doctor",
    icon: <Stethoscope className="w-3.5 h-3.5" />,
  },
  {
    id: "admin",
    label: "Admin",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
  },
];

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Patient Portal & Specialists",
    subtitle: "Discover specialists across 8 departments, book & print Rx",
  },
  appointments: {
    title: "Doctor Schedule & Consultations",
    subtitle: "Manage OPD appointment queue and issue digital prescriptions",
  },
  patients: {
    title: "Patients & Clinical EMR",
    subtitle: "Inpatient & outpatient directory, allergies, blood groups & history",
  },
  wards: {
    title: "Wards, ICU & Bed Management",
    subtitle: "Real-time bed occupancy, inpatient admissions & discharges",
  },
  pharmacy: {
    title: "Hospital Pharmacy & Diagnostic Lab",
    subtitle: "Medicine inventory alerts, restocking & lab test orders",
  },
  billing: {
    title: "Hospital Billing & Invoices",
    subtitle: "OPD, Ward/ICU & Lab invoices, payment tracking & receipts",
  },
  doctors: {
    title: "Hospital Command & Analytics",
    subtitle: "Enterprise revenue, bed capacity & specialist roster control",
  },
  settings: {
    title: "Hospital Settings & Data",
    subtitle: "Configure hospital branding, hours & demo data",
  },
};

export default function Navbar({
  role,
  setRole,
  activeTab,
  onOpenMobileMenu,
  appointments,
  invoices,
}: NavbarProps) {
  const [showNotifs, setShowNotifs] = useState(false);

  const scheduledApts = appointments
    .filter((a) => a.status === "Scheduled")
    .slice(0, 3);
  const pendingInvoices = invoices
    .filter((i) => i.status === "Pending")
    .slice(0, 2);
  const notifCount = scheduledApts.length + pendingInvoices.length;
  const headerInfo = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-bold text-sm sm:text-base text-slate-900 truncate">
              {headerInfo.title}
            </h2>
            <p className="hidden sm:block text-xs text-slate-500 truncate">
              {headerInfo.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <nav
            aria-label="Role switcher"
            className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70"
          >
            {ROLES.map((item) => {
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setRole(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? "bg-white text-blue-600 shadow-sm ring-1 ring-slate-200/60"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.icon}
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              aria-label="Notifications"
              className="relative p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
            >
              <Bell className="w-4 h-4" />
              {notifCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {notifCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifs(false)}
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-3.5 z-50 space-y-2.5">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">
                      Live Hospital Alerts
                    </span>
                    <span className="text-[11px] text-blue-600 font-semibold">
                      {notifCount} Active
                    </span>
                  </div>

                  {notifCount === 0 && (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      All caught up! No pending alerts.
                    </p>
                  )}

                  {scheduledApts.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs flex items-start gap-2.5"
                    >
                      <CalendarClock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-800">
                          Upcoming: {apt.patientName}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {apt.doctorName} • {apt.date} ({apt.timeSlot})
                        </p>
                      </div>
                    </div>
                  ))}

                  {pendingInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100 text-xs flex items-start gap-2.5"
                    >
                      <Receipt className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-800">
                          Pending Payment: {inv.id}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {inv.patientName} • Rs. {inv.amount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
