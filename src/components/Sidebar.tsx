"use client";

import { ClinicSettings, NavTab } from "@/lib/types";
import {
  Activity,
  BarChart3,
  BedDouble,
  Calendar,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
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
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

/**
 * Collapsible clinical navigation sidebar with desktop icon-rail mode
 * and responsive mobile drawer.
 */
export default function Sidebar({
  activeTab,
  setActiveTab,
  settings,
  scheduledCount,
  pendingInvoicesCount,
  patientsCount,
  availableBedsCount,
  lowStockCount,
  collapsed,
  setCollapsed,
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
      badgeTone?: string;
    }[];
  }[] = [
    {
      title: "Clinical Care",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: "overview",
          label: "Specialists & Booking",
          icon: <Activity className="w-4 h-4" />,
        },
        {
          id: "appointments",
          label: "Doctor Schedule",
          icon: <Calendar className="w-4 h-4" />,
          badge: scheduledCount,
          badgeTone: "bg-teal-50 text-[#0F766E]",
        },
        {
          id: "patients",
          label: "Patients & EMR",
          icon: <Users className="w-4 h-4" />,
          badge: patientsCount,
          badgeTone: "bg-slate-100 text-slate-700",
        },
        {
          id: "wards",
          label: "Wards & Bed Control",
          icon: <BedDouble className="w-4 h-4" />,
          badge: availableBedsCount,
          badgeTone: "bg-emerald-50 text-emerald-700",
        },
      ],
    },
    {
      title: "Operations",
      items: [
        {
          id: "pharmacy",
          label: "Pharmacy & Lab",
          icon: <FlaskConical className="w-4 h-4" />,
          badge: lowStockCount,
          badgeTone: "bg-amber-50 text-amber-700",
        },
        {
          id: "billing",
          label: "Billing & Invoices",
          icon: <CreditCard className="w-4 h-4" />,
          badge: pendingInvoicesCount,
          badgeTone: "bg-red-50 text-red-700",
        },
        {
          id: "doctors",
          label: "Specialists & Analytics",
          icon: <BarChart3 className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "System",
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

  const renderContent = (isMobileDrawer: boolean) => {
    const isCollapsed = !isMobileDrawer && collapsed;

    return (
      <div
        className={`flex flex-col h-full bg-white text-[#0F172A] border-r border-slate-200 transition-all duration-200 ${
          isCollapsed ? "w-[72px]" : "w-64"
        }`}
      >
        {/* Brand & Collapse Toggle */}
        <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0F766E] text-white flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="font-bold text-sm tracking-tight text-[#0F172A] block truncate">
                  MedFlow HMS
                </span>
                <span className="text-[11px] text-slate-500 block truncate">
                  {settings.clinicName}
                </span>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F766E] hover:bg-slate-100 transition"
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {groups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!isCollapsed && (
                <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  {group.title}
                </p>
              )}
              <nav aria-label={group.title} className="space-y-1">
                {group.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      title={isCollapsed ? item.label : undefined}
                      className={`w-full flex items-center ${
                        isCollapsed ? "justify-center px-2" : "justify-between px-3"
                      } py-2.5 rounded-lg text-sm transition ${
                        active
                          ? "bg-teal-50 text-[#0F766E] font-semibold border border-teal-200"
                          : "text-slate-600 font-medium hover:bg-slate-50 hover:text-[#0F172A] border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={
                            active ? "text-[#0F766E]" : "text-slate-400"
                          }
                        >
                          {item.icon}
                        </span>
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>
                      {!isCollapsed &&
                        item.badge !== undefined &&
                        item.badge > 0 && (
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              item.badgeTone || "bg-slate-100 text-slate-600"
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

        {/* Footer Status */}
        {!isCollapsed && (
          <div className="p-4 border-t border-slate-100">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Hospital Status
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Active 24/7
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {settings.workingHours}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside className="hidden md:block shrink-0 sticky top-0 h-screen">
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{renderContent(true)}</div>
        </div>
      )}
    </>
  );
}
