"use client";

import { useState } from "react";
import { Appointment, Patient, Prescription } from "@/lib/types";
import {
  AlertCircle,
  Download,
  Droplets,
  Eye,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";

interface PatientsEMRProps {
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  onAddPatient: (p: Omit<Patient, "id" | "patientType">) => void;
}

export default function PatientsEMR({
  patients,
  appointments,
  prescriptions,
  onAddPatient,
}: PatientsEMRProps) {
  const [search, setSearch] = useState("");
  const [bloodFilter, setBloodFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("30");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">("Male");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [allergies, setAllergies] = useState("None");

  const filtered = patients.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search);
    const matchesBlood =
      bloodFilter === "All" || p.bloodGroup === bloodFilter;
    return matchesSearch && matchesBlood;
  });

  const allergyCount = patients.filter(
    (p) => p.allergies.toLowerCase() !== "none"
  ).length;

  const handleExportCSV = () => {
    const header =
      "ID,Name,Phone,Age,Gender,Blood Group,Allergies,Last Visit\n";
    const rows = filtered
      .map(
        (p) =>
          `${p.id},"${p.name}","${p.phone}",${p.age},${p.gender},${p.bloodGroup},"${p.allergies}",${p.lastVisit}`
      )
      .join("\n");
    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medflow-patients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddPatient({
      name: name.trim(),
      phone: phone.trim(),
      age: Number(age) || 30,
      gender,
      bloodGroup,
      allergies: allergies.trim() || "None",
      lastVisit: new Date().toISOString().slice(0, 10),
    });
    setName("");
    setPhone("");
    setShowModal(false);
  };

  const patientHistoryApts = selectedPatient
    ? appointments.filter(
        (a) =>
          a.patientName.toLowerCase() === selectedPatient.name.toLowerCase()
      )
    : [];
  const patientHistoryRx = selectedPatient
    ? prescriptions.filter(
        (r) =>
          r.patientName.toLowerCase() === selectedPatient.name.toLowerCase()
      )
    : [];

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">
              Registered Patients
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {patients.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">
              Allergy Alerts
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {allergyCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">
              Blood Groups Indexed
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {new Set(patients.map((p) => p.bloodGroup)).size}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Droplets className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Actions & Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patient name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
            />
          </div>
          <select
            value={bloodFilter}
            onChange={(e) => setBloodFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
          >
            <option value="All">All Blood Groups</option>
            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Register Patient
          </button>
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm">
                  {p.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500">{p.phone}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-100">
                <Droplets className="w-3.5 h-3.5" />
                {p.bloodGroup}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-slate-100">
              <div>
                <span className="text-slate-400 block">Age / Gender</span>
                <span className="font-semibold text-slate-700">
                  {p.age} yrs • {p.gender}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Last Visit</span>
                <span className="font-semibold text-slate-700">
                  {p.lastVisit}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="text-xs bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl text-slate-600 truncate flex-1">
                <span className="font-semibold text-slate-800">Allergies:</span>{" "}
                {p.allergies}
              </div>
              <button
                onClick={() => setSelectedPatient(p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                EMR
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Patient Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                Register New Patient
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hassan Raza"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) =>
                      setGender(e.target.value as "Male" | "Female" | "Other")
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Blood
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                      (bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Known Allergies
                </label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Save Patient Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Patient Full EMR Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  {selectedPatient.name} — Clinical EMR
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedPatient.age} yrs • {selectedPatient.gender} • Blood{" "}
                  {selectedPatient.bloodGroup} • Allergies:{" "}
                  {selectedPatient.allergies}
                </p>
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Visit History ({patientHistoryApts.length})
              </h4>
              {patientHistoryApts.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No appointments recorded yet.
                </p>
              ) : (
                patientHistoryApts.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between items-center"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {a.doctorName} ({a.specialty})
                      </p>
                      <p className="text-slate-500">
                        {a.date} at {a.timeSlot} • {a.reason}
                      </p>
                    </div>
                    <span className="font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                      {a.status}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Prescriptions ({patientHistoryRx.length})
              </h4>
              {patientHistoryRx.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No digital prescriptions issued.
                </p>
              ) : (
                patientHistoryRx.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-xs space-y-1"
                  >
                    <p className="font-bold text-slate-900">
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
        </div>
      )}
    </div>
  );
}
