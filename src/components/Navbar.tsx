"use client";

import { useMemo, useState } from "react";
import {
  Appointment,
  Doctor,
  Invoice,
  NavTab,
  Patient,
  Role,
} from "@/lib/types";
import {
  Bell,
  CalendarClock,
  ChevronDown,
  LogOut,
  Menu,
  Receipt,
  Search,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";

interface NavbarProps {
  role: Role;
  userName: string;
  onChangeRole: (role: Role) => void;
  onSignOut: () => void;
  activeTab: NavTab;
  onNavigateTab: (tab: NavTab) => void;
  onOpenMobileMenu: () => void;
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  invoices: Invoice[];
}

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Enterprise Hospital Dashboard",
    subtitle: "7-day activity chart, financial overview, bed occupancy, pharmacy & lab alerts",
  },
  doctors: {
    title: "Specialists & Analytics",
    subtitle: "Department revenue breakdown, workload & specialist roster management",
  },
  overview: {
    title: "Specialists & Booking",
    subtitle: "Search hospital specialists, book visits & print prescriptions",
  },
  appointments: {
    title: "Doctor Schedule",
    subtitle: "Manage OPD appointment queue and issue digital prescriptions",
  },
  patients: {
    title: "Patients & EMR",
    subtitle: "Patient directory, blood groups, allergies & clinical history",
  },
  wards: {
    title: "Wards & Bed Control",
    subtitle: "Live bed occupancy across ICU, ER, Maternity & General wards",
  },
  pharmacy: {
    title: "Pharmacy & Lab",
    subtitle: "Medicine inventory alerts, restocking & diagnostic lab orders",
  },
  billing: {
    title: "Billing & Invoices",
    subtitle: "OPD, Ward/ICU & Lab invoices, payment status & receipts",
  },
  settings: {
    title: "Hospital Settings",
    subtitle: "Configure hospital profile, branding & demo data management",
  },
};

const ROLE_LABELS: Record<Role, string> = {
  patient: "Patient Portal",
  doctor: "Physician",
  admin: "Administrator",
};

/**
 * Top application bar featuring page title, global quick search,
 * live hospital notifications, and an accessible user menu.
 */
export default function Navbar({
  role,
  userName,
  onChangeRole,
  onSignOut,
  activeTab,
  onNavigateTab,
  onOpenMobileMenu,
  doctors,
  patients,
  appointments,
  invoices,
}: NavbarProps) {
  const [globalSearch, setGlobalSearch] = useState("");
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const scheduledApts = appointments
    .filter((a) => a.status === "Scheduled")
    .slice(0, 3);
  const pendingInvoices = invoices
    .filter((i) => i.status === "Pending")
    .slice(0, 2);
  const notifCount = scheduledApts.length + pendingInvoices.length;
  const headerInfo = TAB_TITLES[activeTab];

  // Global quick-search results across doctors, patients, and invoices
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    const results: { id: string; label: string; meta: string; tab: NavTab }[] =
      [];

    doctors.forEach((d) => {
      if (
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q)
      ) {
        results.push({
          id: d.id,
          label: d.name,
          meta: `Specialist • ${d.specialty}`,
          tab: "overview",
        });
      }
    });

    patients.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.phone.includes(q)) {
        results.push({
          id: p.id,
          label: p.name,
          meta: `Patient EMR • ${p.bloodGroup}`,
          tab: "patients",
        });
      }
    });

    invoices.forEach((inv) => {
      if (
        inv.id.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q)
      ) {
        results.push({
          id: inv.id,
          label: `${inv.id} — ${inv.patientName}`,
          meta: `Invoice • Rs. ${inv.amount.toLocaleString()} (${inv.status})`,
          tab: "billing",
        });
      }
    });

    return results.slice(0, 6);
  }, [globalSearch, doctors, patients, invoices]);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Drawer Button + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-semibold text-base text-[#0F172A] truncate">
              {headerInfo.title}
            </h1>
            <p className="hidden lg:block text-xs text-slate-500 truncate">
              {headerInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Center/Right: Global Search + Notifications + User Menu */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Global Search */}
          <div className="relative hidden sm:block w-56 lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Quick search doctor, patient, invoice..."
              aria-label="Global hospital search"
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] focus:bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E] transition"
            />
            {globalSearch.trim() && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setGlobalSearch("")}
                />
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-lg p-2 z-50 space-y-1">
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 text-center">
                      No matching hospital records found.
                    </p>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={`${res.tab}-${res.id}`}
                        type="button"
                        onClick={() => {
                          onNavigateTab(res.tab);
                          setGlobalSearch("");
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 transition"
                      >
                        <p className="text-xs font-semibold text-[#0F172A] truncate">
                          {res.label}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {res.meta}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifs(!showNotifs);
                setShowUserMenu(false);
              }}
              aria-label="Notifications"
              className="relative p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
            >
              <Bell className="w-4 h-4" />
              {notifCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F766E] text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-white">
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
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      Hospital Alerts
                    </span>
                    <span className="text-[11px] font-medium text-[#0F766E]">
                      {notifCount} active
                    </span>
                  </div>

                  {notifCount === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      No pending alerts right now.
                    </p>
                  ) : (
                    <>
                      {scheduledApts.map((apt) => (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => {
                            onNavigateTab("appointments");
                            setShowNotifs(false);
                          }}
                          className="w-full text-left p-2.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-slate-100 text-xs flex items-start gap-2.5 transition"
                        >
                          <CalendarClock className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-[#0F172A]">
                              Upcoming: {apt.patientName}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              {apt.doctorName} • {apt.date} ({apt.timeSlot})
                            </p>
                          </div>
                        </button>
                      ))}
                      {pendingInvoices.map((inv) => (
                        <button
                          key={inv.id}
                          type="button"
                          onClick={() => {
                            onNavigateTab("billing");
                            setShowNotifs(false);
                          }}
                          className="w-full text-left p-2.5 rounded-lg bg-amber-50/70 hover:bg-amber-50 border border-amber-100 text-xs flex items-start gap-2.5 transition"
                        >
                          <Receipt className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-[#0F172A]">
                              Pending Invoice: {inv.id}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              {inv.patientName} • Rs.{" "}
                              {inv.amount.toLocaleString()}
                            </p>
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifs(false);
              }}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition"
              aria-label="User menu"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0F766E] text-white text-xs font-semibold flex items-center justify-center">
                {userName
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-[#0F172A] leading-none">
                  {userName}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {ROLE_LABELS[role]}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg p-2 z-50 space-y-1">
                  <div className="px-2.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0F172A] truncate">
                      {userName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Signed in as {ROLE_LABELS[role]}
                    </p>
                  </div>

                  <p className="px-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Switch Role
                  </p>
                  {(
                    [
                      {
                        id: "admin" as Role,
                        label: "Administrator",
                        icon: <ShieldCheck className="w-3.5 h-3.5" />,
                      },
                      {
                        id: "doctor" as Role,
                        label: "Physician",
                        icon: <Stethoscope className="w-3.5 h-3.5" />,
                      },
                      {
                        id: "patient" as Role,
                        label: "Patient Portal",
                        icon: <User className="w-3.5 h-3.5" />,
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onChangeRole(item.id);
                        setShowUserMenu(false);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition ${
                        role === item.id
                          ? "bg-teal-50 text-[#0F766E] font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
