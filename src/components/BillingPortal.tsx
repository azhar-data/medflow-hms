"use client";

import { useState } from "react";
import { ClinicSettings, Invoice } from "@/lib/types";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Printer,
  Receipt,
  Search,
  X,
} from "lucide-react";

interface BillingPortalProps {
  invoices: Invoice[];
  settings: ClinicSettings;
  onMarkPaid: (id: string) => void;
}

export default function BillingPortal({
  invoices,
  settings,
  onMarkPaid,
}: BillingPortalProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | "Paid" | "Pending">("All");
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  const filtered = invoices.filter((inv) => {
    const matchesSearch =
      inv.patientName.toLowerCase().includes(search.toLowerCase()) ||
      inv.id.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || inv.status === filter;
    return matchesSearch && matchesFilter;
  });

  const totalBilled = invoices.reduce((s, i) => s + i.amount, 0);
  const paidTotal = invoices
    .filter((i) => i.status === "Paid")
    .reduce((s, i) => s + i.amount, 0);
  const pendingTotal = invoices
    .filter((i) => i.status === "Pending")
    .reduce((s, i) => s + i.amount, 0);

  const handleExportCSV = () => {
    const header = "Invoice ID,Patient,Category,Doctor,Date,Amount,Status,Method\n";
    const rows = filtered
      .map(
        (i) =>
          `${i.id},"${i.patientName}","${i.category}","${i.doctorName}",${i.date},${i.amount},${i.status},${i.paymentMethod}`
      )
      .join("\n");
    const blob = new Blob([header + rows], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medflow-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">
              Total Billed
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              Rs. {totalBilled.toLocaleString()}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-600">
              Collected Revenue
            </span>
            <p className="text-2xl font-extrabold text-emerald-900 mt-1">
              Rs. {paidTotal.toLocaleString()}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-600">
              Pending Dues
            </span>
            <p className="text-2xl font-extrabold text-amber-900 mt-1">
              Rs. {pendingTotal.toLocaleString()}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search invoice # or patient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          {(["All", "Paid", "Pending"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                filter === tab
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">Patient</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Doctor</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-slate-400" />
                      {inv.id}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">
                    {inv.patientName}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                      {inv.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 text-xs">
                    {inv.doctorName}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                      {inv.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 text-xs">
                    {inv.date}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    Rs. {inv.amount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        inv.status === "Paid"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    {inv.status === "Pending" && (
                      <button
                        onClick={() => onMarkPaid(inv.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Paid
                      </button>
                    )}
                    <button
                      onClick={() => setPreviewInvoice(inv)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">
                  {settings.clinicName}
                </h3>
                <p className="text-xs text-slate-500">
                  {settings.address} • {settings.phone}
                </p>
              </div>
              <button
                onClick={() => setPreviewInvoice(null)}
                className="no-print p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block">Receipt No.</span>
                <span className="font-bold text-slate-900 text-sm">
                  {previewInvoice.id}
                </span>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-bold ${
                  previewInvoice.status === "Paid"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {previewInvoice.status.toUpperCase()}
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Patient Name</span>
                <span className="font-semibold text-slate-900">
                  {previewInvoice.patientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service Category</span>
                <span className="font-semibold text-blue-700">
                  {previewInvoice.category}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Consulting Doctor</span>
                <span className="font-semibold text-slate-900">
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
                <span className="font-bold text-slate-900">Total Fee</span>
                <span className="font-extrabold text-blue-700">
                  Rs. {previewInvoice.amount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="no-print flex gap-2">
              <button
                onClick={() => setPreviewInvoice(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
