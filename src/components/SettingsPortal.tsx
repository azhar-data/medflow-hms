"use client";

import { useEffect, useState } from "react";
import { ClinicSettings } from "@/lib/types";
import {
  Building2,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
} from "lucide-react";
import { Button } from "./ui/Button";
import { Card, CardHeader } from "./ui/Card";
import { Input } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface SettingsPortalProps {
  settings: ClinicSettings;
  onSaveSettings: (next: ClinicSettings) => void;
  onResetDemoData: () => void;
}

/**
 * Hospital Settings screen with grouped validated profile form,
 * live letterhead preview, and confirmation modal for resetting demo data.
 */
export default function SettingsPortal({
  settings,
  onSaveSettings,
  onResetDemoData,
}: SettingsPortalProps) {
  const [form, setForm] = useState<ClinicSettings>(settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.clinicName.trim()) {
      errs.clinicName = "Hospital name cannot be empty.";
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      errs.email = "Enter a valid support email address.";
    }
    if (!form.phone.trim()) {
      errs.phone = "Contact phone number is required.";
    }
    if (!form.address.trim()) {
      errs.address = "Hospital address is required.";
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onSaveSettings(form);
    setErrors({});
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleConfirmReset = () => {
    onResetDemoData();
    setConfirmReset(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <Card className="xl:col-span-2">
        <CardHeader
          title="Hospital Profile & Branding"
          subtitle="Details saved here appear across printed receipts, prescriptions, and login."
        />
        <div className="p-6 space-y-5">
          {saved && (
            <div
              role="status"
              className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Hospital settings saved successfully.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Hospital Name"
                required
                leftIcon={<Building2 className="w-4 h-4" />}
                value={form.clinicName}
                onChange={(e) => {
                  setForm({ ...form, clinicName: e.target.value });
                  setErrors({ ...errors, clinicName: "" });
                }}
                error={errors.clinicName}
              />
              <Input
                label="Support Email"
                type="email"
                required
                leftIcon={<Mail className="w-4 h-4" />}
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors({ ...errors, email: "" });
                }}
                error={errors.email}
              />
            </div>

            <Input
              label="Hospital Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                required
                leftIcon={<Phone className="w-4 h-4" />}
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  setErrors({ ...errors, phone: "" });
                }}
                error={errors.phone}
              />
              <Input
                label="Working Hours"
                leftIcon={<Clock className="w-4 h-4" />}
                value={form.workingHours}
                onChange={(e) =>
                  setForm({ ...form, workingHours: e.target.value })
                }
              />
            </div>

            <Input
              label="Hospital Address"
              required
              leftIcon={<MapPin className="w-4 h-4" />}
              value={form.address}
              onChange={(e) => {
                setForm({ ...form, address: e.target.value });
                setErrors({ ...errors, address: "" });
              }}
              error={errors.address}
            />

            <div className="pt-2">
              <Button type="submit" icon={<Save className="w-4 h-4" />}>
                Save Hospital Settings
              </Button>
            </div>
          </form>
        </div>
      </Card>

      <div className="space-y-6">
        {/* Live Letterhead Preview */}
        <div className="rounded-xl bg-[#0F766E] text-white p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-md">
              Live Letterhead Preview
            </span>
            <ShieldCheck className="w-5 h-5 text-teal-100" />
          </div>
          <div>
            <h3 className="font-bold text-lg">{form.clinicName}</h3>
            <p className="text-xs text-teal-100 mt-0.5">{form.tagline}</p>
          </div>
          <div className="pt-3 border-t border-white/15 space-y-1 text-xs text-teal-50">
            <p>{form.address}</p>
            <p>
              {form.phone} • {form.email}
            </p>
            <p className="text-teal-200 font-medium">{form.workingHours}</p>
          </div>
        </div>

        {/* Data Management */}
        <Card>
          <CardHeader
            title="Data Management"
            subtitle="Restore clean hospital seed data"
          />
          <div className="p-6 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Appointments, wards, pharmacy stock, patients, and invoices are
              stored locally in your browser. Reset anytime to restore the
              initial sample records.
            </p>
            {resetDone && (
              <div
                role="status"
                className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg"
              >
                Hospital demo data restored cleanly.
              </div>
            )}
            <Button
              type="button"
              variant="danger"
              className="w-full"
              onClick={() => setConfirmReset(true)}
              icon={<RotateCcw className="w-4 h-4" />}
            >
              Reset Demo Data
            </Button>
          </div>
        </Card>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset All Demo Data?"
        subtitle="Any local edits will be replaced with clean sample records."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to restore all doctors, patients,
            appointments, beds, pharmacy stock, and invoices back to defaults?
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmReset(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleConfirmReset}
            >
              Confirm Reset
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
