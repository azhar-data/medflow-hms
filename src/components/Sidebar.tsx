"use client";
import {
  Activity,
  ArrowUpRight,
  BedDouble,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  Settings,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { ROLE_TABS } from "@/lib/access";
import type { ClinicSettings, NavTab, Role } from "@/lib/types";
interface Props {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  settings: ClinicSettings;
  role: Role;
  scheduledCount: number;
  pendingInvoicesCount: number;
  patientsCount: number;
  availableBedsCount: number;
  lowStockCount: number;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}
const links = [
  {
    id: "dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    group: "WORKSPACE",
  },
  {
    id: "overview",
    label: "Book an appointment",
    icon: Calendar,
    group: "WORKSPACE",
  },
  {
    id: "appointments",
    label: "Appointments",
    icon: Calendar,
    group: "PATIENT CARE",
  },
  {
    id: "patients",
    label: "Patients & records",
    icon: Users,
    group: "PATIENT CARE",
  },
  {
    id: "wards",
    label: "Wards & beds",
    icon: BedDouble,
    group: "PATIENT CARE",
  },
  {
    id: "doctors",
    label: "Medical team",
    icon: Stethoscope,
    group: "OPERATIONS",
  },
  {
    id: "pharmacy",
    label: "Pharmacy & lab",
    icon: FlaskConical,
    group: "OPERATIONS",
  },
  {
    id: "billing",
    label: "Billing & invoices",
    icon: CreditCard,
    group: "OPERATIONS",
  },
  {
    id: "settings",
    label: "Settings & access",
    icon: Settings,
    group: "ADMINISTRATION",
  },
] as const;
export default function Sidebar(p: Props) {
  const render = (mobile: boolean) => {
    const compact = p.collapsed && !mobile;
    let lastGroup = "";
    return (
      <div
        className={`flex h-full flex-col bg-[#102d33] text-slate-300 ${compact ? "w-[78px]" : "w-[252px]"}`}
      >
        <div className="flex h-[86px] shrink-0 items-center gap-2.5 px-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#58d9b5] text-[#102d33]">
            <Activity size={21} />
          </span>
          {!compact && (
            <span className="text-[23px] font-bold tracking-tight text-white">
              medflow<span className="text-[#58d9b5]">.</span>
            </span>
          )}
          {mobile && (
            <button
              aria-label="Close navigation"
              className="ml-auto p-1"
              onClick={() => p.setMobileOpen(false)}
            >
              <X size={18} />
            </button>
          )}
        </div>
        {!compact && (
          <div className="mx-4 mb-6 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.035] p-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-teal-200">
              <Stethoscope size={16} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-white">
                {p.settings.clinicName}
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-wider text-slate-400">
                {p.role} workspace
              </p>
            </div>
          </div>
        )}
        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3"
        >
          {links
            .filter((item) => ROLE_TABS[p.role].includes(item.id))
            .map((item) => {
              const heading = item.group !== lastGroup;
              lastGroup = item.group;
              const count =
                item.id === "appointments"
                  ? p.scheduledCount
                  : item.id === "billing"
                    ? p.pendingInvoicesCount
                    : item.id === "pharmacy"
                      ? p.lowStockCount
                      : 0;
              return (
                <div key={item.id}>
                  {heading && !compact && (
                    <p className="px-3 pb-2 pt-5 text-[9px] font-semibold tracking-[.16em] text-slate-500">
                      {item.group}
                    </p>
                  )}
                  <button
                    aria-current={p.activeTab === item.id ? "page" : undefined}
                    title={compact ? item.label : undefined}
                    onClick={() => {
                      p.setActiveTab(item.id);
                      p.setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[12px] transition ${p.activeTab === item.id ? "bg-[#58d9b5] font-semibold text-[#102d33]" : "text-slate-300 hover:bg-white/5 hover:text-white"} ${compact ? "justify-center" : ""}`}
                  >
                    <item.icon size={17} className="shrink-0" />
                    {!compact && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {count > 0 && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[9px] ${p.activeTab === item.id ? "bg-black/10" : "bg-white/10 text-teal-100"}`}
                          >
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
        </nav>
        <div className="p-4">
          {!compact && (
            <div className="mb-4 rounded-xl border border-white/10 p-3">
              <div className="flex items-center justify-between text-[10px] text-teal-100">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#58d9b5]" />
                  Connected workspace
                </span>
                <ArrowUpRight size={12} />
              </div>
              <p className="mt-2 text-[9px] leading-4 text-slate-400">
                A little more clarity.
                <br />A lot more room to care.
              </p>
            </div>
          )}
          <button
            onClick={() => p.setCollapsed(!p.collapsed)}
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden w-full items-center gap-2 rounded-lg px-2 py-2 text-[10px] text-slate-400 hover:bg-white/5 md:flex"
          >
            {compact ? (
              <ChevronRight size={16} />
            ) : (
              <>
                <ChevronLeft size={16} />
                Collapse menu
              </>
            )}
          </button>
        </div>
      </div>
    );
  };
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:p-3"
      >
        Skip to main content
      </a>
      <aside className="sticky top-0 hidden h-screen shrink-0 md:block">
        {render(false)}
      </aside>
      {p.mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            aria-label="Close navigation overlay"
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => p.setMobileOpen(false)}
          />
          <aside className="relative h-full">{render(true)}</aside>
        </div>
      )}
    </>
  );
}
