"use client";

import { useState } from "react";
import {
  Doctor,
  LabStatus,
  LabTestOrder,
  MedicineItem,
  Patient,
} from "@/lib/types";
import {
  AlertTriangle,
  FlaskConical,
  Pill,
  Plus,
  Search,
  X,
} from "lucide-react";

interface PharmacyLabPortalProps {
  medicines: MedicineItem[];
  labOrders: LabTestOrder[];
  doctors: Doctor[];
  patients: Patient[];
  onUpdateStock: (id: string, delta: number) => void;
  onAddMedicine: (med: Omit<MedicineItem, "id">) => void;
  onUpdateLabStatus: (id: string, status: LabStatus) => void;
  onAddLabOrder: (order: Omit<LabTestOrder, "id" | "status">) => void;
}

export default function PharmacyLabPortal({
  medicines,
  labOrders,
  doctors,
  patients,
  onUpdateStock,
  onAddMedicine,
  onUpdateLabStatus,
  onAddLabOrder,
}: PharmacyLabPortalProps) {
  const [subTab, setSubTab] = useState<"pharmacy" | "lab">("pharmacy");
  const [search, setSearch] = useState("");
  const [showMedModal, setShowMedModal] = useState(false);
  const [showLabModal, setShowLabModal] = useState(false);

  const [medName, setMedName] = useState("");
  const [medCategory, setMedCategory] = useState("Antibiotic");
  const [medStock, setMedStock] = useState("50");
  const [medPrice, setMedPrice] = useState("350");

  const [labPatient, setLabPatient] = useState(patients[0]?.name || "");
  const [labDoctor, setLabDoctor] = useState(doctors[0]?.name || "");
  const [labTest, setLabTest] = useState("Complete Blood Count (CBC)");
  const [labDept, setLabDept] = useState("Pathology");
  const [labCost, setLabCost] = useState("1800");

  const lowStockCount = medicines.filter(
    (m) => m.stock <= m.reorderLevel
  ).length;
  const readyLabCount = labOrders.filter((l) => l.status === "Ready").length;

  const filteredMeds = medicines.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.category.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLabs = labOrders.filter(
    (l) =>
      l.patientName.toLowerCase().includes(search.toLowerCase()) ||
      l.testName.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    onAddMedicine({
      name: medName.trim(),
      category: medCategory,
      stock: Number(medStock) || 50,
      reorderLevel: 30,
      unitPrice: Number(medPrice) || 200,
    });
    setMedName("");
    setShowMedModal(false);
  };

  const handleSaveLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!labPatient.trim() || !labTest.trim()) return;
    onAddLabOrder({
      patientName: labPatient.trim(),
      doctorName: labDoctor,
      testName: labTest.trim(),
      department: labDept,
      date: new Date().toISOString().slice(0, 10),
      cost: Number(labCost) || 1500,
    });
    setShowLabModal(false);
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">
              Pharmacy SKUs
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {medicines.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-600">
              Low Stock Alerts
            </span>
            <p className="text-2xl font-extrabold text-amber-900 mt-1">
              {lowStockCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-indigo-600">
              Lab Reports Ready
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {readyLabCount} / {labOrders.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FlaskConical className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sub-navigation & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab("pharmacy")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === "pharmacy"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Pill className="w-4 h-4" />
            Pharmacy Inventory ({medicines.length})
          </button>
          <button
            onClick={() => setSubTab("lab")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === "lab"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            Lab & Diagnostics ({labOrders.length})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={
                subTab === "pharmacy"
                  ? "Search medicine..."
                  : "Search patient or test..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
            />
          </div>
          {subTab === "pharmacy" ? (
            <button
              onClick={() => setShowMedModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4" />
              Add Medicine
            </button>
          ) : (
            <button
              onClick={() => setShowLabModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4" />
              Order Lab Test
            </button>
          )}
        </div>
      </div>

      {/* Pharmacy Table */}
      {subTab === "pharmacy" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">Medicine Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Unit Price</th>
                  <th className="py-3.5 px-4">Stock Level</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Quick Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredMeds.map((med) => {
                  const low = med.stock <= med.reorderLevel;
                  return (
                    <tr key={med.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {med.name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {med.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-800">
                        Rs. {med.unitPrice.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {med.stock} units
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            low
                              ? "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20"
                              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                          }`}
                        >
                          {low ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => onUpdateStock(med.id, -5)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                        >
                          -5 Dispense
                        </button>
                        <button
                          onClick={() => onUpdateStock(med.id, 50)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                        >
                          +50 Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lab Table */}
      {subTab === "lab" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">Order ID</th>
                  <th className="py-3.5 px-4">Patient</th>
                  <th className="py-3.5 px-4">Diagnostic Test</th>
                  <th className="py-3.5 px-4">Referred By</th>
                  <th className="py-3.5 px-4">Cost</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredLabs.map((lab) => (
                  <tr key={lab.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {lab.id}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {lab.patientName}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <span className="font-semibold text-slate-900 block">
                        {lab.testName}
                      </span>
                      <span className="text-slate-400">{lab.department}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {lab.doctorName}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-xs">
                      Rs. {lab.cost.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          lab.status === "Ready"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                            : lab.status === "In Progress"
                            ? "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20"
                            : "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20"
                        }`}
                      >
                        {lab.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {lab.status !== "Ready" && (
                        <button
                          onClick={() =>
                            onUpdateLabStatus(
                              lab.id,
                              lab.status === "Pending" ? "In Progress" : "Ready"
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                        >
                          {lab.status === "Pending"
                            ? "Start Test"
                            : "Mark Ready"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Medicine Modal */}
      {showMedModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                Add Medicine to Pharmacy
              </h3>
              <button
                onClick={() => setShowMedModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMed} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Medicine Name
                </label>
                <input
                  required
                  type="text"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="e.g. Azithromycin 500mg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={medCategory}
                    onChange={(e) => setMedCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={medStock}
                    onChange={(e) => setMedStock(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (Rs.)
                  </label>
                  <input
                    type="number"
                    value={medPrice}
                    onChange={(e) => setMedPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
              >
                Save Medicine
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Order Lab Test Modal */}
      {showLabModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                Order Diagnostic Lab Test
              </h3>
              <button
                onClick={() => setShowLabModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveLab} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Name
                </label>
                <input
                  required
                  type="text"
                  value={labPatient}
                  onChange={(e) => setLabPatient(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Referring Doctor
                </label>
                <select
                  value={labDoctor}
                  onChange={(e) => setLabDoctor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Test Name
                </label>
                <input
                  required
                  type="text"
                  value={labTest}
                  onChange={(e) => setLabTest(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    value={labDept}
                    onChange={(e) => setLabDept(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  >
                    <option value="Pathology">Pathology</option>
                    <option value="Radiology">Radiology</option>
                    <option value="Cardiology Diagnostics">
                      Cardiology Diagnostics
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cost (Rs.)
                  </label>
                  <input
                    required
                    type="number"
                    value={labCost}
                    onChange={(e) => setLabCost(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
              >
                Create Lab Order & Invoice
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
