import React from "react";

export type BadgeVariant =
  | "success"
  | "warning"
  | "critical"
  | "info"
  | "neutral";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20",
  critical: "bg-red-50 text-red-700 ring-1 ring-red-600/20",
  info: "bg-teal-50 text-[#0F766E] ring-1 ring-[#0F766E]/20",
  neutral: "bg-slate-100 text-slate-700 ring-1 ring-slate-300/60",
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

/**
 * Semantic status badge (green=success, amber=pending, red=critical, teal=info).
 */
export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
