"use client";

import { useState } from "react";
import { Appointment, Doctor, HospitalBed, Invoice } from "@/lib/types";
import {
  Activity,
  BedDouble,
  CalendarCheck,
  DollarSign,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { Card, CardHeader, StatCard } from "./ui/Card";
import { Column, DataTable } from "./ui/DataTable";
import { Input } from "./ui/Input";
import { Modal } from "./ui/Modal";

interface AdminPortalProps {
  doctors: Doctor[];
  appointments: Appointment[];
  invoices: Invoice[];
  beds: HospitalBed[];
  onAddDoctor: (
    doc: Omit<Doctor, "id" | "rating" | "avatarColor" | "patientsCount">,
  ) => Promise<boolean>;
  onRemoveDoctor: (id: string) => void;
}

/**
 * Hospital Dashboard featuring real KPI cards, real-data charts,
 * recent activity feed, and a sortable/paginated specialist table.
 */
export default function AdminPortal({
  doctors,
  appointments,
  invoices,
  beds,
  onAddDoctor,
  onRemoveDoctor,
}: AdminPortalProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmRemoveDoc, setConfirmRemoveDoc] = useState<Doctor | null>(null);

  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("General Physician");
  const [qualification, setQualification] = useState("MBBS, FCPS");
  const [experienceYears, setExperienceYears] = useState("5");
  const [fee, setFee] = useState("2500");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Real metrics derived strictly from state
  const totalRevenue = invoices
    .filter((inv) => inv.status !== "Void")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const paidRevenue = invoices
    .filter((i) => i.status === "Paid")
    .reduce((sum, inv) => sum + inv.amount, 0);

  const completedCount = appointments.filter(
    (a) => a.status === "Completed",
  ).length;
  const completionRate =
    appointments.length > 0
      ? Math.round((completedCount / appointments.length) * 100)
      : 0;

  const occupiedBeds = beds.filter((b) => b.status === "Occupied").length;
  const occupancyRate =
    beds.length > 0 ? Math.round((occupiedBeds / beds.length) * 100) : 0;

  // Revenue breakdown by real invoice category
  const categories = ["Consultation", "Ward & ICU", "Lab & Pharmacy"] as const;
  const categoryStats = categories.map((cat) => {
    const amount = invoices
      .filter((i) => i.category === cat)
      .reduce((s, i) => s + i.amount, 0);
    return { category: cat, amount };
  });
  const maxCategoryAmount = Math.max(...categoryStats.map((c) => c.amount), 1);

  // Doctor workload computed from real appointments
  const doctorWorkload = doctors.map((doc) => {
    const docApts = appointments.filter((a) => a.doctorId === doc.id);
    return {
      id: doc.id,
      name: doc.name,
      specialty: doc.specialty,
      visits: docApts.length,
    };
  });
  const maxVisits = Math.max(...doctorWorkload.map((d) => d.visits), 1);

  // Recent activity strictly from appointments + invoices
  const recentActivities = [
    ...appointments.slice(0, 3).map((a) => ({
      id: `act-${a.id}`,
      title: `${a.patientName} — ${a.doctorName}`,
      meta: `${a.date} • ${a.timeSlot}`,
      status: a.status,
    })),
    ...invoices.slice(0, 2).map((i) => ({
      id: `act-${i.id}`,
      title: `Invoice ${i.id} (${i.category})`,
      meta: `${i.patientName} • Rs. ${i.amount.toLocaleString()}`,
      status: i.status,
    })),
  ].slice(0, 5);

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3) {
      nextErrors.name = "Enter specialist's full name (at least 3 characters).";
    }
    if (!specialty.trim()) {
      nextErrors.specialty = "Specialty is required.";
    }
    if (!qualification.trim()) {
      nextErrors.qualification = "Qualification is required.";
    }
    if (Number(experienceYears) < 1 || Number(experienceYears) > 60) {
      nextErrors.experienceYears = "Enter valid years between 1 and 60.";
    }
    if (Number(fee) < 500) {
      nextErrors.fee = "Consultation fee must be at least Rs. 500.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const saved = await onAddDoctor({
      name: name.trim().startsWith("Dr.") ? name.trim() : `Dr. ${name.trim()}`,
      specialty: specialty.trim(),
      department: specialty.trim(),
      qualification: qualification.trim(),
      experienceYears: Number(experienceYears),
      fee: Number(fee),
      availableDays: ["Mon", "Wed", "Fri"],
      slots: ["09:00 AM", "11:00 AM", "03:00 PM"],
    });
    if (!saved) return;

    setName("");
    setErrors({});
    setShowAddModal(false);
  };

  const columns: Column<Doctor>[] = [
    {
      key: "name",
      header: "Specialist",
      sortValue: (d) => d.name,
      render: (d) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{d.name}</p>
          <p className="text-xs text-slate-500">{d.qualification}</p>
        </div>
      ),
    },
    {
      key: "specialty",
      header: "Department",
      sortValue: (d) => d.specialty,
      render: (d) => <Badge variant="info">{d.specialty}</Badge>,
    },
    {
      key: "experience",
      header: "Experience",
      sortValue: (d) => d.experienceYears,
      render: (d) => (
        <span className="text-slate-700">{d.experienceYears} years</span>
      ),
    },
    {
      key: "fee",
      header: "Fee",
      sortValue: (d) => d.fee,
      render: (d) => (
        <span className="font-semibold text-[#0F172A]">
          Rs. {d.fee.toLocaleString()}
        </span>
      ),
    },
    {
      key: "days",
      header: "OPD Days",
      render: (d) => (
        <span className="text-xs text-slate-600">
          {d.availableDays.join(", ")}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (d) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setConfirmRemoveDoc(d)}
          aria-label={`Remove ${d.name}`}
          className="text-red-600 hover:bg-red-50"
          icon={<Trash2 className="w-4 h-4" />}
        >
          Deactivate
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Hospital Billing"
          value={`Rs. ${totalRevenue.toLocaleString()}`}
          helper={`Rs. ${paidRevenue.toLocaleString()} collected`}
          tone="green"
          icon={<DollarSign className="w-5 h-5" />}
        />
        <StatCard
          label="Total Appointments"
          value={appointments.length}
          helper={`${completionRate}% completion rate`}
          tone="teal"
          icon={<CalendarCheck className="w-5 h-5" />}
        />
        <StatCard
          label="Bed Occupancy"
          value={`${occupiedBeds} / ${beds.length}`}
          helper={`${occupancyRate}% occupied across wards`}
          tone={occupancyRate > 80 ? "red" : "amber"}
          icon={<BedDouble className="w-5 h-5" />}
        />
        <StatCard
          label="Active Specialists"
          value={doctors.length}
          helper={`${new Set(doctors.map((d) => d.department)).size} departments`}
          tone="neutral"
          icon={<Users className="w-5 h-5" />}
        />
      </div>

      {/* Real-Data Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue & Workload Charts */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Revenue by Department & Doctor Workload"
            subtitle="Computed directly from current hospital invoices and appointments"
          />
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Billing Breakdown
              </p>
              {categoryStats.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">
                      {item.category}
                    </span>
                    <span className="font-semibold text-[#0F766E]">
                      Rs. {item.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0F766E] rounded-full transition-all"
                      style={{
                        width: `${(item.amount / maxCategoryAmount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Specialist Queue Share
              </p>
              {doctorWorkload.slice(0, 4).map((doc) => (
                <div key={doc.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#0F172A] truncate">
                      {doc.name}
                    </span>
                    <span className="font-semibold text-slate-700 shrink-0">
                      {doc.visits} visits
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all"
                      style={{ width: `${(doc.visits / maxVisits) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader
            title="Recent Hospital Activity"
            subtitle="Latest appointments and invoices"
          />
          <div className="p-4 space-y-2.5">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-100 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Activity className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F172A] truncate">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {act.meta}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    act.status === "Completed" || act.status === "Paid"
                      ? "success"
                      : act.status === "Cancelled"
                        ? "critical"
                        : "warning"
                  }
                >
                  {act.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Specialist Directory Table */}
      <DataTable
        data={doctors}
        columns={columns}
        rowKey={(d) => d.id}
        pageSize={5}
        searchPlaceholder="Search specialist or department..."
        searchFilter={(d, q) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.qualification.toLowerCase().includes(q)
        }
        actionsSlot={
          <Button
            type="button"
            onClick={() => setShowAddModal(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Add Specialist
          </Button>
        }
        emptyTitle="No specialists found"
        emptyDescription="Add a new specialist or clear your search filter."
      />

      {/* Add Specialist Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Specialist"
        subtitle="Register a physician to the hospital OPD roster"
      >
        <form onSubmit={handleCreateDoctor} noValidate className="space-y-4">
          <Input
            label="Doctor Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors({ ...errors, name: "" });
            }}
            error={errors.name}
            placeholder="e.g. Dr. Kamran Ali"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Specialty"
              required
              value={specialty}
              onChange={(e) => {
                setSpecialty(e.target.value);
                setErrors({ ...errors, specialty: "" });
              }}
              error={errors.specialty}
            />
            <Input
              label="Qualification"
              required
              value={qualification}
              onChange={(e) => {
                setQualification(e.target.value);
                setErrors({ ...errors, qualification: "" });
              }}
              error={errors.qualification}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Experience (Years)"
              type="number"
              required
              value={experienceYears}
              onChange={(e) => {
                setExperienceYears(e.target.value);
                setErrors({ ...errors, experienceYears: "" });
              }}
              error={errors.experienceYears}
            />
            <Input
              label="Consultation Fee (Rs.)"
              type="number"
              required
              value={fee}
              onChange={(e) => {
                setFee(e.target.value);
                setErrors({ ...errors, fee: "" });
              }}
              error={errors.fee}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Specialist</Button>
          </div>
        </form>
      </Modal>

      {/* Remove Confirmation Modal */}
      <Modal
        open={Boolean(confirmRemoveDoc)}
        onClose={() => setConfirmRemoveDoc(null)}
        title="Deactivate Specialist"
        subtitle="This removes the physician from future bookings."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to remove{" "}
            <strong className="text-[#0F172A]">{confirmRemoveDoc?.name}</strong>{" "}
            ({confirmRemoveDoc?.specialty}) from the active roster?
          </p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmRemoveDoc(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                if (confirmRemoveDoc) {
                  onRemoveDoctor(confirmRemoveDoc.id);
                  setConfirmRemoveDoc(null);
                }
              }}
            >
              Confirm Remove
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
