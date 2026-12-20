"use client";

import { useState } from "react";
import { downloadCSV } from "@/lib/csv";
import { ClinicSettings, Invoice } from "@/lib/types";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Printer,
  Receipt,
} from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { StatCard } from "./ui/Card";
import { Column, DataTable } from "./ui/DataTable";
import { Modal } from "./ui/Modal";

interface BillingPortalProps {
  invoices: Invoice[];
  readOnly?: boolean;
  settings: ClinicSettings;
  onMarkPaid: (id: string) => void;
}

/**
 * Billing & Invoices screen featuring revenue KPIs, category & status filters,
 * sortable/paginated DataTable, CSV export, and printable receipt modal.
 */
export default function BillingPortal({
  invoices,
  readOnly = false,
  settings,
  onMarkPaid,
}: BillingPortalProps) {
  const [filter, setFilter] = useState<"All" | "Paid" | "Pending" | "Void">(
    "All",
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  const filtered = invoices.filter((inv) => {
    const matchStatus = filter === "All" || inv.status === filter;
    const matchCategory =
      categoryFilter === "All" || inv.category === categoryFilter;
    return matchStatus && matchCategory;
  });

  const totalBilled = invoices
    .filter((i) => i.status !== "Void")
    .reduce((s, i) => s + i.amount, 0);
  const paidTotal = invoices
    .filter((i) => i.status === "Paid")
    .reduce((s, i) => s + i.amount, 0);
  const pendingTotal = invoices
    .filter((i) => i.status === "Pending")
    .reduce((s, i) => s + i.amount, 0);

  const handleExportCSV = () =>
    downloadCSV("medflow-invoices.csv", [
      [
        "Invoice ID",
        "Patient",
        "Category",
        "Doctor",
        "Date",
        "Amount",
        "Status",
        "Method",
      ],
      ...filtered.map((i) => [
        i.id,
        i.patientName,
        i.category,
        i.doctorName,
        i.date,
        i.amount,
        i.status,
        i.paymentMethod,
      ]),
    ]);

  const columns: Column<Invoice>[] = [
    {
      key: "id",
      header: "Invoice #",
      sortValue: (i) => i.id,
      render: (i) => (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
          <Receipt className="w-4 h-4 text-slate-400" />
          {i.id}
        </span>
      ),
    },
    {
      key: "patient",
      header: "Patient",
      sortValue: (i) => i.patientName,
      render: (i) => (
        <span className="font-medium text-[#0F172A]">{i.patientName}</span>
      ),
    },
    {
      key: "category",
      header: "Category",
      sortValue: (i) => i.category,
      render: (i) => <Badge variant="info">{i.category}</Badge>,
    },
    {
      key: "doctor",
      header: "Doctor",
      sortValue: (i) => i.doctorName,
      render: (i) => (
        <span className="text-xs text-slate-600">{i.doctorName}</span>
      ),
    },
    {
      key: "date",
      header: "Date",
      sortValue: (i) => i.date,
      render: (i) => <span className="text-xs text-slate-500">{i.date}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      sortValue: (i) => i.amount,
      render: (i) => (
        <span className="font-bold text-[#0F172A]">
          Rs. {i.amount.toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (i) => i.status,
      render: (i) => (
        <Badge
          variant={
            i.status === "Paid"
              ? "success"
              : i.status === "Void"
                ? "neutral"
                : "warning"
          }
        >
          {i.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (i) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {!readOnly && i.status === "Pending" && (
            <Button
              type="button"
              size="sm"
              onClick={() => onMarkPaid(i.id)}
              icon={<CheckCircle2 className="w-3.5 h-3.5" />}
            >
              Mark Paid
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPreviewInvoice(i)}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            View invoice
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Billed"
          value={`Rs. ${totalBilled.toLocaleString()}`}
          tone="teal"
          icon={<DollarSign className="w-5 h-5" />}
        />
        <StatCard
          label="Collected Revenue"
          value={`Rs. ${paidTotal.toLocaleString()}`}
          tone="green"
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          label="Pending Dues"
          value={`Rs. ${pendingTotal.toLocaleString()}`}
          tone="amber"
          icon={<Clock className="w-5 h-5" />}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(i) => i.id}
        pageSize={6}
        searchPlaceholder="Search invoice #, patient, or doctor..."
        searchFilter={(i, q) =>
          i.id.toLowerCase().includes(q) ||
          i.patientName.toLowerCase().includes(q) ||
          i.doctorName.toLowerCase().includes(q)
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by invoice category"
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
            >
              <option value="All">All Categories</option>
              <option value="Consultation">Consultation</option>
              <option value="Ward & ICU">Ward & ICU</option>
              <option value="Lab & Pharmacy">Lab & Pharmacy</option>
            </select>
            {(["All", "Paid", "Pending", "Void"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  filter === tab
                    ? "bg-[#0F766E] text-white border-[#0F766E]"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
        actionsSlot={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            icon={<Download className="w-4 h-4" />}
          >
            Export CSV
          </Button>
        }
        emptyTitle="No invoices found"
        emptyDescription="Adjust your search, category, or status filters."
      />

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title={settings.clinicName}
        subtitle={`${settings.address} • ${settings.phone}`}
      >
        {previewInvoice && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 block">
                  Invoice No.
                </span>
                <span className="font-bold text-sm text-[#0F172A] break-all">
                  {previewInvoice.id}
                </span>
              </div>
              <Badge
                variant={
                  previewInvoice.status === "Paid" ? "success" : "warning"
                }
              >
                {previewInvoice.status.toUpperCase()}
              </Badge>
            </div>

            <div className="bg-[#F8FAFC] rounded-lg p-4 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Patient Name</span>
                <span className="font-semibold text-[#0F172A]">
                  {previewInvoice.patientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service Category</span>
                <span className="font-semibold text-[#0F766E]">
                  {previewInvoice.category}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Consulting Doctor</span>
                <span className="font-semibold text-[#0F172A]">
                  {previewInvoice.doctorName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Visit Date</span>
                <span className="font-medium text-slate-700">
                  {previewInvoice.date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-medium text-slate-700">
                  {previewInvoice.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-bold text-[#0F172A]">Total Fee</span>
                <span className="font-bold text-[#0F766E]">
                  Rs. {previewInvoice.amount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="no-print flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPreviewInvoice(null)}
              >
                Close
              </Button>
              <Button
                type="button"
                onClick={() => window.print()}
                icon={<Printer className="w-4 h-4" />}
              >
                Print Invoice
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
