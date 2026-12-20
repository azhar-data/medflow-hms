import type { NavTab, Role } from "./types";
export const ROLE_TABS: Record<Role, NavTab[]> = {
  admin: [
    "dashboard",
    "overview",
    "appointments",
    "patients",
    "wards",
    "pharmacy",
    "billing",
    "doctors",
    "settings",
  ],
  doctor: ["appointments", "patients", "pharmacy"],
  patient: ["overview", "billing"],
};
export const HOME_TAB: Record<Role, NavTab> = {
  admin: "dashboard",
  doctor: "appointments",
  patient: "overview",
};
