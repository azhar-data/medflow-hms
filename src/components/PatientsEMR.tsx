"use client";

import { useState } from "react";
import { downloadCSV } from "@/lib/csv";
import { Appointment, Patient, Prescription } from "@/lib/types";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Droplets,
  Eye,
  Plus,
  UserPlus,
  Users,
} from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { StatCard } from "./ui/Card";
import { Column, DataTable } from "./ui/DataTable";
import { Input, Select } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface PatientsEMRProps {
  patients: Patient[];
  readOnly?: boolean;
  appointments: Appointment[];
  prescriptions: Prescription[];
  onAddPatient: (p: Omit<Patient, "id" | "patientType">) => Promise<boolean>;
}

/**
 * Patients & Clinical EMR screen with blood group filters, sortable/paginated
 * patient table, inline-validated registration modal, and EMR history viewer.
 */
export default function PatientsEMR({
  patients,
  readOnly = false,
  appointments,
  prescriptions,
  onAddPatient,
}: PatientsEMRProps) {
  const [bloodFilter, setBloodFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [bloodGroup, setBloodGroup] = useState("Unknown");
  const [allergies, setAllergies] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState("");

  const filteredByBlood =
    bloodFilter === "All"
      ? patients
      : patients.filter((p) => p.bloodGroup === bloodFilter);

  const allergyCount = patients.filter(
    (p) => p.allergies.toLowerCase() !== "none",
  ).length;

  const handleExportCSV = () =>
    downloadCSV("medflow-patients.csv", [
      [
        "ID",
        "Name",
        "Phone",
        "Age",
        "Gender",
        "Blood Group",
        "Allergies",
        "Last Visit",
      ],
      ...filteredByBlood.map((p) => [
        p.id,
        p.name,
        p.phone,
        p.age,
        p.gender,
        p.bloodGroup,
        p.allergies,
        p.lastVisit,
      ]),
    ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Patient full name must be at least 2 characters.";
    }
    if (!phone.trim() || phone.trim().length < 7) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    if (
      !age.trim() ||
      !Number.isInteger(Number(age)) ||
      Number(age) < 0 ||
      Number(age) > 120
    ) {
      nextErrors.age = "Enter an age between 0 and 120.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const saved = await onAddPatient({
      name: name.trim(),
      phone: phone.trim(),
      age: Number(age),
      gender,
      bloodGroup,
      allergies: allergies.trim() || "Unknown",
      lastVisit: new Date().toISOString().slice(0, 10),
    });
    if (!saved) return;

    setToast(`Patient ${name.trim()} registered in EMR.`);
    setTimeout(() => setToast(""), 3500);
    setName("");
    setPhone("");
    setErrors({});
    setShowModal(false);
  };

  const columns: Column<Patient>[] = [
    {
      key: "name",
      header: "Patient",
      sortValue: (p) => p.name,
      render: (p) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{p.name}</p>
          <p className="text-xs text-slate-500">{p.phone}</p>
        </div>
      ),
    },
    {
      key: "demographics",
      header: "Age / Gender",
      sortValue: (p) => p.age,
      render: (p) => (
        <span className="text-xs text-slate-700">
          {p.age} yrs • {p.gender}
        </span>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood Group",
      sortValue: (p) => p.bloodGroup,
      render: (p) => <Badge variant="critical">{p.bloodGroup}</Badge>,
    },
    {
      key: "allergies",
      header: "Allergies",
      render: (p) => (
        <Badge
          variant={p.allergies.toLowerCase() === "none" ? "neutral" : "warning"}
        >
          {p.allergies}
        </Badge>
      ),
    },
    {
      key: "type",
      header: "Type",
      sortValue: (p) => p.patientType,
      render: (p) => (
        <Badge variant={p.patientType === "Inpatient" ? "info" : "neutral"}>
          {p.patientType}
        </Badge>
      ),
    },
    {
      key: "lastVisit",
      header: "Last Visit",
      sortValue: (p) => p.lastVisit,
      render: (p) => (
        <span className="text-xs text-slate-600">{p.lastVisit}</span>
      ),
    },
    {
      key: "actions",
      header: "EMR",
      align: "right",
      render: (p) => (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setSelectedPatient(p)}
          icon={<Eye className="w-3.5 h-3.5" />}
        >
          View EMR
        </Button>
      ),
    },
  ];

  const patientHistoryApts = selectedPatient
    ? appointments.filter((a) => a.patientId === selectedPatient.id)
    : [];
  const patientHistoryRx = selectedPatient
    ? prescriptions.filter((r) => r.patientId === selectedPatient.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Registered Patients"
          value={patients.length}
          tone="teal"
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          label="Allergy Alerts"
          value={allergyCount}
          tone="amber"
          icon={<AlertCircle className="w-5 h-5" />}
        />
        <StatCard
          label="Blood Groups Indexed"
          value={new Set(patients.map((p) => p.bloodGroup)).size}
          tone="red"
          icon={<Droplets className="w-5 h-5" />}
        />
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {toast}
        </div>
      )}

      <DataTable
        data={filteredByBlood}
        columns={columns}
        rowKey={(p) => p.id}
        pageSize={6}
        searchPlaceholder="Search patient name, phone, or allergy..."
        searchFilter={(p, q) =>
          p.name.toLowerCase().includes(q) ||
          p.phone.includes(q) ||
          p.allergies.toLowerCase().includes(q)
        }
        filtersSlot={
          <select
            value={bloodFilter}
            onChange={(e) => setBloodFilter(e.target.value)}
            aria-label="Filter by blood group"
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
          >
            <option value="All">All Blood Groups</option>
            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        }
        actionsSlot={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              icon={<Download className="w-4 h-4" />}
            >
              Export CSV
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={readOnly}
              onClick={() => {
                setShowModal(true);
                setErrors({});
              }}
              icon={<UserPlus className="w-4 h-4" />}
            >
              Register Patient
            </Button>
          </>
        }
        emptyTitle="No matching patients"
        emptyDescription="Try clearing your search or blood group filter."
      />

      {/* Register Patient Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Register New Patient"
        subtitle="Create a new clinical EMR profile"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors({ ...errors, name: "" });
            }}
            error={errors.name}
            placeholder="e.g. Hassan Raza"
          />
          <Input
            label="Phone Number"
            type="tel"
            required
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors({ ...errors, phone: "" });
            }}
            error={errors.phone}
            placeholder="+92 300 0000000"
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Age"
              type="number"
              value={age}
              onChange={(e) => {
                setAge(e.target.value);
                setErrors({ ...errors, age: "" });
              }}
              error={errors.age}
            />
            <Select
              label="Gender"
              value={gender}
              onChange={(e) =>
                setGender(e.target.value as "Male" | "Female" | "Other")
              }
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>
            <Select
              label="Blood Group"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
            >
              {[
                "Unknown",
                "A+",
                "A-",
                "B+",
                "B-",
                "O+",
                "O-",
                "AB+",
                "AB-",
              ].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="Known Allergies"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="None, Penicillin, etc."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" icon={<Plus className="w-4 h-4" />}>
              Save Patient
            </Button>
          </div>
        </form>
      </Modal>

      {/* Clinical EMR Modal */}
      <Modal
        open={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        title={
          selectedPatient ? `${selectedPatient.name} — Clinical EMR` : "EMR"
        }
        subtitle={
          selectedPatient
            ? `${selectedPatient.age} yrs • ${selectedPatient.gender} • Blood ${selectedPatient.bloodGroup} • Allergies: ${selectedPatient.allergies}`
            : undefined
        }
        maxWidth="lg"
      >
        {selectedPatient && (
          <div className="space-y-5">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Visit History ({patientHistoryApts.length})
              </h4>
              {patientHistoryApts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No appointments recorded yet.
                </p>
              ) : (
                patientHistoryApts.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs flex justify-between items-center gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        {a.doctorName} ({a.specialty})
                      </p>
                      <p className="text-slate-500">
                        {a.date} at {a.timeSlot} • {a.reason}
                      </p>
                    </div>
                    <Badge
                      variant={
                        a.status === "Completed"
                          ? "success"
                          : a.status === "Cancelled"
                            ? "critical"
                            : "info"
                      }
                    >
                      {a.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Prescriptions ({patientHistoryRx.length})
              </h4>
              {patientHistoryRx.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No digital prescriptions issued.
                </p>
              ) : (
                patientHistoryRx.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-lg bg-teal-50/50 border border-teal-200 text-xs space-y-1"
                  >
                    <p className="font-semibold text-[#0F172A]">
                      {r.diagnosis} ({r.date})
                    </p>
                    <ul className="list-disc list-inside text-slate-700">
                      {r.medications.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
