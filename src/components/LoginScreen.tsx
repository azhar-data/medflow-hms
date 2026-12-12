"use client";

import React, { useState } from "react";
import { ClinicSettings, Role } from "@/lib/types";
import {
  Activity,
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

interface LoginScreenProps {
  settings: ClinicSettings;
  onLogin: (role: Role, userName: string) => void;
}

const ROLE_OPTIONS: {
  id: Role;
  label: string;
  desc: string;
  defaultEmail: string;
  defaultName: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "patient",
    label: "Patient",
    desc: "Book specialists & view Rx",
    defaultEmail: "patient@medflowhospital.com",
    defaultName: "Ali Raza",
    icon: <User className="w-4 h-4" />,
  },
  {
    id: "doctor",
    label: "Doctor",
    desc: "OPD queue & prescriptions",
    defaultEmail: "ayesha.khan@medflowhospital.com",
    defaultName: "Dr. Ayesha Khan",
    icon: <Stethoscope className="w-4 h-4" />,
  },
  {
    id: "admin",
    label: "Admin",
    desc: "Analytics, wards & billing",
    defaultEmail: "admin@medflowhospital.com",
    defaultName: "Hospital Administrator",
    icon: <ShieldCheck className="w-4 h-4" />,
  },
];

/**
 * Centered, branded login gate allowing users to sign in with role selection
 * and inline form validation while preserving existing portal workflows.
 */
export default function LoginScreen({ settings, onLogin }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<Role>("admin");
  const [email, setEmail] = useState("admin@medflowhospital.com");
  const [password, setPassword] = useState("medflow123");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    const match = ROLE_OPTIONS.find((r) => r.id === role);
    if (match) setEmail(match.defaultEmail);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim() || !email.includes("@")) {
      nextErrors.email = "Please enter a valid hospital or personal email.";
    }
    if (!password.trim() || password.trim().length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const activeOption = ROLE_OPTIONS.find((r) => r.id === selectedRole);
    onLogin(selectedRole, activeOption?.defaultName || email.split("@")[0]);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#0F766E] text-white flex items-center justify-center mx-auto shadow-md">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            {settings.clinicName}
          </h1>
          <p className="text-sm text-slate-500">{settings.tagline}</p>
        </div>

        {/* Centered Login Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Sign in to MedFlow HMS
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Choose your portal role and verify credentials to continue.
            </p>
          </div>

          {/* Role Picker */}
          <div className="grid grid-cols-3 gap-2">
            {ROLE_OPTIONS.map((opt) => {
              const active = selectedRole === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectRole(opt.id)}
                  className={`p-3 rounded-lg border text-left transition ${
                    active
                      ? "bg-teal-50 border-[#0F766E] text-[#0F766E]"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <div className="mb-1.5">{opt.icon}</div>
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-[11px] text-slate-500 leading-tight mt-0.5 hidden sm:block">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4" />}
              placeholder="name@medflowhospital.com"
            />

            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password)
                  setErrors({ ...errors, password: undefined });
              }}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4" />}
              helperText="Demo credentials are pre-filled for instant access."
              placeholder="Enter password"
            />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In as{" "}
              {ROLE_OPTIONS.find((r) => r.id === selectedRole)?.label}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500">
          {settings.address} • {settings.workingHours}
        </p>
      </div>
    </div>
  );
}
