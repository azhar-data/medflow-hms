"use client";
import { useState } from "react";
import { Building2, Check, Save } from "lucide-react";
import type { ClinicSettings } from "@/lib/types";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Card, CardHeader } from "./ui/Card";
export default function SettingsPortal({
  settings,
  onSaveSettings,
}: {
  settings: ClinicSettings;
  onSaveSettings: (value: ClinicSettings) => Promise<boolean>;
}) {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);
  const labels: Record<keyof ClinicSettings, string> = {
    clinicName: "Hospital name",
    tagline: "Tagline",
    phone: "Contact phone",
    email: "Contact email",
    address: "Address",
    workingHours: "Working hours",
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    if (await onSaveSettings(form)) setSaved(true);
  }
  return (
    <div className="mb-6 grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader
          title="Hospital profile"
          subtitle="Your hospital details appear on invoices and prescriptions."
        />
        <form className="grid gap-5 p-6 sm:grid-cols-2" onSubmit={submit}>
          {(Object.keys(labels) as (keyof ClinicSettings)[]).map((key) => (
            <Input
              key={key}
              label={labels[key]}
              type={key === "email" ? "email" : "text"}
              required
              maxLength={200}
              value={form[key]}
              onChange={(e) => {
                setSaved(false);
                setForm({ ...form, [key]: e.target.value });
              }}
            />
          ))}
          <div className="flex items-center gap-4 sm:col-span-2">
            <Button type="submit" icon={<Save size={15} />}>
              Save profile
            </Button>
            {saved && (
              <span
                role="status"
                className="flex items-center gap-1 text-xs text-teal-700"
              >
                <Check size={14} />
                Saved
              </span>
            )}
          </div>
        </form>
      </Card>
      <div className="rounded-2xl bg-[#102d33] p-7 text-white">
        <Building2 size={24} className="mb-8 text-teal-300" />
        <p className="mb-2 text-[10px] uppercase tracking-widest text-teal-200">
          Document preview
        </p>
        <h2 className="text-xl font-semibold">{form.clinicName}</h2>
        <p className="mt-2 text-xs leading-6 text-slate-300">{form.tagline}</p>
        <div className="mt-8 space-y-2 border-t border-white/10 pt-5 text-xs leading-5 text-slate-300">
          <p>{form.address}</p>
          <p>{form.phone}</p>
          <p>{form.email}</p>
          <p>{form.workingHours}</p>
        </div>
      </div>
    </div>
  );
}
