"use client";

import { ClinicSettings, NavTab } from "@/lib/types";
import {
  Activity,
  BarChart3,
  BedDouble,
  Calendar,
  CreditCard,
  FlaskConical,
  Settings,
  Stethoscope,
  Users,
  X,
} from "lucide-react";

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  settings: ClinicSettings;
  scheduledCount: number;
  pendingInvoicesCount: number;
  patientsCount: number;
  availableBedsCount: number;
  lowStockCount: number;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  settings,
  scheduledCount,
  pendingInvoicesCount,
  patientsCount,
  availableBedsCount,
  lowStockCount,
  mobileOpen,
  setMobileOpen,
}: SidebarProps) {
  const groups: {
    title: string;
    items: {
      id: NavTab;
      label: string;
      icon: React.ReactNode;
      badge?: number;
      badgeColor?: string;
    }[];
  }[] = [
    {
      title: "Clinical Care",
      items: [
        {
          id: "overview",
          label: "Book & Specialists",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          id: "appointments",
          label: "Doctor Schedule",
          icon: <Calendar className="w-4 h-4" />,
          badge: scheduledCount,
          badgeColor: "bg-blue-100 text-blue-700",
        },
        {
          id: "patients",
          label: "Patients & EMR",
          icon: <Users className="w-4 h-4" />,
          badge: patientsCount,
          badgeColor: "bg-slate-100 text-slate-600",
        },
        {
          id: "wards",
          label: "Wards & Bed Control",
          icon: <BedDouble className="w-4 h-4" />,
          badge: availableBedsCount,
          badgeColor: "bg-emerald-100 text-emerald-700",
        },
      ],
    },
    {
      title: "Diagnostics & Ops",
      items: [
        {
          id: "pharmacy",
          label: "Pharmacy & Lab",
          icon: <FlaskConical className="w-4 h-4" />,
          badge: lowStockCount,
          badgeColor: "bg-amber-100 text-amber-700",
        },
        {
          id: "billing",
          label: "Billing & Invoices",
          icon: <CreditCard className="w-4 h-4" />,
          badge: pendingInvoicesCount,
          badgeColor: "bg-rose-100 text-rose-700",
        },
        {
          id: "doctors",
          label: "Hospital Analytics",
          icon: <BarChart3 className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Administration",
      items: [
        {
          id: "settings",
          label: "Hospital Settings",
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
  ];

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-800 border-r border-slate-200/80 w-64 lg:w-72">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
            <Stethoscope className="w-5 h-5 stroke-[2.25]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-slate-900">
                MedFlow
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200/70">
                HMS
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              {settings.clinicName}
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {groups.map((group) => (
          <div key={group.title} className="space-y-1.5">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {group.title}
            </p>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-all ${
                      active
                        ? "bg-blue-50/90 text-blue-700 font-semibold border border-blue-200/70 shadow-xs"
                        : "text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900 border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={active ? "text-blue-600" : "text-slate-400"}
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          item.badgeColor || "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Hospital Status Card */}
      <div className="p-4 border-t border-slate-100">
        <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/60 border border-blue-100/80 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Hospital ER & OPD
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              24/7 Live
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate">
            {settings.workingHours}
          </p>
          <p className="text-[11px] text-slate-400 truncate">
            {settings.address}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
