"use client";

import { useState } from "react";
import {
  Doctor,
  LabStatus,
  LabTestOrder,
  MedicineItem,
  Patient,
} from "@/lib/types";
import { AlertTriangle, FlaskConical, Pill, Plus } from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { StatCard } from "./ui/Card";
import { Column, DataTable } from "./ui/DataTable";
import { Input, Select } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface PharmacyLabPortalProps {
  medicines: MedicineItem[];
  readOnlyStock?: boolean;
  labOrders: LabTestOrder[];
  doctors: Doctor[];
  patients: Patient[];
  onUpdateStock: (id: string, delta: number) => void;
  onAddMedicine: (med: Omit<MedicineItem, "id">) => Promise<boolean>;
  onUpdateLabStatus: (id: string, status: LabStatus) => void;
  onAddLabOrder: (
    order: Omit<LabTestOrder, "id" | "status">,
  ) => Promise<boolean>;
}

/**
 * Pharmacy Inventory & Diagnostic Lab screen using sortable/paginated DataTables
 * with stock-status and lab-status filters plus validated creation modals.
 */
export default function PharmacyLabPortal({
  medicines,
  readOnlyStock = false,
  labOrders,
  doctors,
  patients,
  onUpdateStock,
  onAddMedicine,
  onUpdateLabStatus,
  onAddLabOrder,
}: PharmacyLabPortalProps) {
  const [subTab, setSubTab] = useState<"pharmacy" | "lab">("pharmacy");
  const [stockFilter, setStockFilter] = useState<"All" | "In Stock" | "Low">(
    "All",
  );
  const [labFilter, setLabFilter] = useState<"All" | LabStatus>("All");

  const [showMedModal, setShowMedModal] = useState(false);
  const [showLabModal, setShowLabModal] = useState(false);

  const [medName, setMedName] = useState("");
  const [medCategory, setMedCategory] = useState("Antibiotic");
  const [medStock, setMedStock] = useState("50");
  const [medPrice, setMedPrice] = useState("350");
  const [medErrors, setMedErrors] = useState<Record<string, string>>({});

  const [labPatient, setLabPatient] = useState(patients[0]?.id || "");
  const [labDoctor, setLabDoctor] = useState(doctors[0]?.id || "");
  const [labTest, setLabTest] = useState("Complete Blood Count (CBC)");
  const [labDept, setLabDept] = useState("Pathology");
  const [labCost, setLabCost] = useState("1800");
  const [labErrors, setLabErrors] = useState<Record<string, string>>({});

  const lowStockCount = medicines.filter(
    (m) => m.stock <= m.reorderLevel,
  ).length;
  const readyLabCount = labOrders.filter((l) => l.status === "Ready").length;

  const filteredMeds = medicines.filter((m) => {
    const low = m.stock <= m.reorderLevel;
    if (stockFilter === "Low") return low;
    if (stockFilter === "In Stock") return !low;
    return true;
  });

  const filteredLabs =
    labFilter === "All"
      ? labOrders
      : labOrders.filter((l) => l.status === labFilter);

  const handleSaveMed = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!medName.trim()) errs.medName = "Medicine name is required.";
    if (Number(medStock) < 0) errs.medStock = "Stock cannot be negative.";
    if (Number(medPrice) < 1) errs.medPrice = "Enter a valid unit price.";

    if (Object.keys(errs).length > 0) {
      setMedErrors(errs);
      return;
    }

    const saved = await onAddMedicine({
      name: medName.trim(),
      category: medCategory.trim() || "General",
      stock: Number(medStock),
      reorderLevel: 30,
      unitPrice: Number(medPrice),
    });
    if (!saved) return;
    setMedName("");
    setMedErrors({});
    setShowMedModal(false);
  };

  const handleSaveLab = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!labPatient.trim()) errs.labPatient = "Patient name is required.";
    if (!labTest.trim()) errs.labTest = "Test name is required.";
    if (Number(labCost) < 100) errs.labCost = "Enter a valid test cost.";

    if (Object.keys(errs).length > 0) {
      setLabErrors(errs);
      return;
    }

    const saved = await onAddLabOrder({
      patientId: labPatient,
      doctorId: labDoctor,
      patientName: patients.find((p) => p.id === labPatient)?.name || "",
      doctorName: doctors.find((d) => d.id === labDoctor)?.name || "",
      testName: labTest.trim(),
      department: labDept,
      date: new Date().toISOString().slice(0, 10),
      cost: Number(labCost),
    });
    if (!saved) return;
    setLabErrors({});
    setShowLabModal(false);
  };

  const medColumns: Column<MedicineItem>[] = [
    {
      key: "name",
      header: "Medicine Name",
      sortValue: (m) => m.name,
      render: (m) => (
        <span className="font-semibold text-[#0F172A]">{m.name}</span>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortValue: (m) => m.category,
      render: (m) => (
        <span className="text-xs text-slate-600">{m.category}</span>
      ),
    },
    {
      key: "price",
      header: "Unit Price",
      sortValue: (m) => m.unitPrice,
      render: (m) => (
        <span className="text-xs font-semibold text-[#0F172A]">
          Rs. {m.unitPrice.toLocaleString()}
        </span>
      ),
    },
    {
      key: "stock",
      header: "Stock Level",
      sortValue: (m) => m.stock,
      render: (m) => (
        <span className="font-bold text-[#0F172A]">{m.stock} units</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (m) => (m.stock <= m.reorderLevel ? 0 : 1),
      render: (m) =>
        m.stock <= m.reorderLevel ? (
          <Badge variant="critical">Low Stock</Badge>
        ) : (
          <Badge variant="success">In Stock</Badge>
        ),
    },
    {
      key: "actions",
      header: "Quick Stock",
      align: "right",
      render: (m) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={readOnlyStock}
            onClick={() => onUpdateStock(m.id, -5)}
          >
            -5 Dispense
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={readOnlyStock}
            onClick={() => onUpdateStock(m.id, 50)}
          >
            +50 Restock
          </Button>
        </div>
      ),
    },
  ];

  const labColumns: Column<LabTestOrder>[] = [
    {
      key: "id",
      header: "Order ID",
      sortValue: (l) => l.id,
      render: (l) => (
        <span className="font-semibold text-[#0F172A]">{l.id}</span>
      ),
    },
    {
      key: "patient",
      header: "Patient",
      sortValue: (l) => l.patientName,
      render: (l) => (
        <span className="font-medium text-slate-700">{l.patientName}</span>
      ),
    },
    {
      key: "test",
      header: "Diagnostic Test",
      sortValue: (l) => l.testName,
      render: (l) => (
        <div>
          <p className="font-semibold text-xs text-[#0F172A]">{l.testName}</p>
          <p className="text-[11px] text-slate-500">{l.department}</p>
        </div>
      ),
    },
    {
      key: "doctor",
      header: "Referred By",
      sortValue: (l) => l.doctorName,
      render: (l) => (
        <span className="text-xs text-slate-600">{l.doctorName}</span>
      ),
    },
    {
      key: "cost",
      header: "Cost",
      sortValue: (l) => l.cost,
      render: (l) => (
        <span className="font-semibold text-xs text-[#0F172A]">
          Rs. {l.cost.toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (l) => l.status,
      render: (l) => (
        <Badge
          variant={
            l.status === "Ready"
              ? "success"
              : l.status === "In Progress"
                ? "info"
                : "warning"
          }
        >
          {l.status}
        </Badge>
      ),
    },
    {
      key: "update",
      header: "Action",
      align: "right",
      render: (l) =>
        l.status !== "Ready" ? (
          <Button
            type="button"
            size="sm"
            onClick={() =>
              onUpdateLabStatus(
                l.id,
                l.status === "Pending" ? "In Progress" : "Ready",
              )
            }
          >
            {l.status === "Pending" ? "Start Test" : "Mark Ready"}
          </Button>
        ) : (
          <span className="text-xs text-slate-400">Completed</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Pharmacy SKUs"
          value={medicines.length}
          tone="teal"
          icon={<Pill className="w-5 h-5" />}
        />
        <StatCard
          label="Low Stock Alerts"
          value={lowStockCount}
          tone={lowStockCount > 0 ? "red" : "green"}
          icon={<AlertTriangle className="w-5 h-5" />}
        />
        <StatCard
          label="Lab Reports Ready"
          value={`${readyLabCount} / ${labOrders.length}`}
          tone="green"
          icon={<FlaskConical className="w-5 h-5" />}
        />
      </div>

      {/* Sub-navigation Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={subTab === "pharmacy" ? "primary" : "outline"}
          size="sm"
          onClick={() => setSubTab("pharmacy")}
          icon={<Pill className="w-4 h-4" />}
        >
          Pharmacy Inventory ({medicines.length})
        </Button>
        <Button
          type="button"
          variant={subTab === "lab" ? "primary" : "outline"}
          size="sm"
          onClick={() => setSubTab("lab")}
          icon={<FlaskConical className="w-4 h-4" />}
        >
          Lab & Diagnostics ({labOrders.length})
        </Button>
      </div>

      {subTab === "pharmacy" ? (
        <DataTable
          data={filteredMeds}
          columns={medColumns}
          rowKey={(m) => m.id}
          pageSize={6}
          searchPlaceholder="Search medicine or category..."
          searchFilter={(m, q) =>
            m.name.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q)
          }
          filtersSlot={
            <div className="flex gap-1.5">
              {(["All", "In Stock", "Low"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStockFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                    stockFilter === f
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {f === "Low" ? "Low Stock" : f}
                </button>
              ))}
            </div>
          }
          actionsSlot={
            <Button
              type="button"
              size="sm"
              disabled={readOnlyStock}
              onClick={() => {
                if (readOnlyStock) return;
                setShowMedModal(true);
                setMedErrors({});
              }}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Medicine
            </Button>
          }
          emptyTitle="No medicines found"
          emptyDescription="Adjust your search or stock filter."
        />
      ) : (
        <DataTable
          data={filteredLabs}
          columns={labColumns}
          rowKey={(l) => l.id}
          pageSize={6}
          searchPlaceholder="Search patient, test, or order ID..."
          searchFilter={(l, q) =>
            l.patientName.toLowerCase().includes(q) ||
            l.testName.toLowerCase().includes(q) ||
            l.id.toLowerCase().includes(q)
          }
          filtersSlot={
            <div className="flex gap-1.5">
              {(["All", "Pending", "In Progress", "Ready"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setLabFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      labFilter === st
                        ? "bg-[#0F766E] text-white border-[#0F766E]"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>
          }
          actionsSlot={
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setShowLabModal(true);
                setLabErrors({});
              }}
              icon={<Plus className="w-4 h-4" />}
            >
              Order Lab Test
            </Button>
          }
          emptyTitle="No lab orders found"
          emptyDescription="Adjust your search or lab status filter."
        />
      )}

      {/* Add Medicine Modal */}
      <Modal
        open={showMedModal}
        onClose={() => setShowMedModal(false)}
        title="Add Medicine to Pharmacy"
      >
        <form onSubmit={handleSaveMed} noValidate className="space-y-4">
          <Input
            label="Medicine Name"
            required
            value={medName}
            onChange={(e) => {
              setMedName(e.target.value);
              setMedErrors({ ...medErrors, medName: "" });
            }}
            error={medErrors.medName}
            placeholder="e.g. Azithromycin 500mg"
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Category"
              value={medCategory}
              onChange={(e) => setMedCategory(e.target.value)}
            />
            <Input
              label="Stock"
              type="number"
              value={medStock}
              onChange={(e) => {
                setMedStock(e.target.value);
                setMedErrors({ ...medErrors, medStock: "" });
              }}
              error={medErrors.medStock}
            />
            <Input
              label="Price (Rs.)"
              type="number"
              value={medPrice}
              onChange={(e) => {
                setMedPrice(e.target.value);
                setMedErrors({ ...medErrors, medPrice: "" });
              }}
              error={medErrors.medPrice}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowMedModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Medicine</Button>
          </div>
        </form>
      </Modal>

      {/* Order Lab Test Modal */}
      <Modal
        open={showLabModal}
        onClose={() => setShowLabModal(false)}
        title="Order Diagnostic Lab Test"
      >
        <form onSubmit={handleSaveLab} noValidate className="space-y-4">
          <Select
            label="Patient"
            required
            value={labPatient}
            onChange={(e) => setLabPatient(e.target.value)}
            error={labErrors.labPatient}
          >
            <option value="">Select a patient</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.phone}
              </option>
            ))}
          </Select>
          <Select
            label="Referring Doctor"
            value={labDoctor}
            onChange={(e) => setLabDoctor(e.target.value)}
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Input
            label="Test Name"
            required
            value={labTest}
            onChange={(e) => {
              setLabTest(e.target.value);
              setLabErrors({ ...labErrors, labTest: "" });
            }}
            error={labErrors.labTest}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Department"
              value={labDept}
              onChange={(e) => setLabDept(e.target.value)}
            >
              <option value="Pathology">Pathology</option>
              <option value="Radiology">Radiology</option>
              <option value="Cardiology Diagnostics">
                Cardiology Diagnostics
              </option>
            </Select>
            <Input
              label="Cost (Rs.)"
              type="number"
              required
              value={labCost}
              onChange={(e) => {
                setLabCost(e.target.value);
                setLabErrors({ ...labErrors, labCost: "" });
              }}
              error={labErrors.labCost}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowLabModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create Lab Order</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
