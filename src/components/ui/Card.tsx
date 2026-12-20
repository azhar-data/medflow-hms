import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Standard white surface card with soft shadow and 12px rounded corners.
 */
export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.025)] ${className}`}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  tone?: "teal" | "green" | "amber" | "red" | "neutral";
  helper?: string;
}

const TONE_MAP: Record<NonNullable<StatCardProps["tone"]>, string> = {
  teal: "bg-teal-50 text-[#0F766E]",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
  neutral: "bg-slate-100 text-slate-700",
};

/**
 * KPI metric card for dashboards and overview strips.
 */
export function StatCard({
  label,
  value,
  icon,
  tone = "teal",
  helper,
}: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-slate-500">{label}</p>
          <p className="text-[30px] leading-tight font-semibold text-[#0F172A] mt-1 tracking-tight">
            {value}
          </p>
          {helper && <p className="text-xs text-slate-500 mt-1">{helper}</p>}
        </div>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONE_MAP[tone]}`}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
