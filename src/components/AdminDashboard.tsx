"use client";

import {
  ArrowRight, ArrowUpRight, BedDouble, CalendarDays, FlaskConical,
  Package, Plus, Users, UserRound, Wallet, Activity, Clock3, HeartPulse
} from "lucide-react";
import type { Appointment, ClinicSettings, Doctor, HospitalBed, Invoice, LabTestOrder, MedicineItem, Patient, NavTab } from "@/lib/types";

interface Props {
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  beds: HospitalBed[];
  invoices: Invoice[];
  medicines: MedicineItem[];
  labOrders: LabTestOrder[];
  settings: ClinicSettings;
  onNavigate: (tab: NavTab) => void;
}

const pkr = (n: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);
const dateLabel = (value: string) => new Date(value + "T00:00:00").toLocaleDateString("en-PK", { day: "numeric", month: "short" });
const initials = (name: string) => name.replace(/^Dr\\.\\s*/i, "").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

function Metric({ title, value, note, icon: Icon, color }: { title: string; value: string; note: string; icon: React.ElementType; color: string }) {
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{title}</p><p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p></div><div className={"rounded-xl p-3 " + color}><Icon size={20}/></div></div>
    <p className="mt-4 text-xs text-slate-400">{note}</p>
  </div>;
}

export default function AdminDashboard({ doctors, patients, appointments, beds, invoices, medicines, labOrders, settings, onNavigate }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const todayAppointments = appointments.filter((a) => a.date === today);
  const occupied = beds.filter((b) => b.status === "Occupied").length;
  const available = beds.filter((b) => b.status === "Available").length;
  const maintenance = beds.filter((b) => b.status === "Maintenance").length;
  const occupancy = beds.length ? Math.round(occupied / beds.length * 100) : 0;
  const paid = invoices.filter((i) => i.status === "Paid").reduce((sum, i) => sum + i.amount, 0);
  const pending = invoices.filter((i) => i.status === "Pending").reduce((sum, i) => sum + i.amount, 0);
  const lowStock = medicines.filter((m) => m.stock <= m.reorderLevel);
  const pendingLabs = labOrders.filter((l) => l.status !== "Ready");
  const recent = [...appointments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const deptMap = doctors.reduce<Record<string, number>>((acc, d) => { acc[d.department] = (acc[d.department] || 0) + 1; return acc; }, {});
  const departments = Object.entries(deptMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const deptTotal = departments.reduce((sum, d) => sum + d[1], 0) || 1;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString("en", { weekday: "short" }), count: appointments.filter((a) => a.date === key).length };
  });
  const max = Math.max(3, ...last7.map((d) => d.count));
  const points = last7.map((d, i) => (28 + i * 64) + "," + (126 - d.count / max * 92)).join(" ");
  const area = "28,126 " + points + " 412,126";

  return <div className="space-y-6 pb-8">
    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-blue-700"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Hospital operations</div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{greeting}, Admin</h1>
        <p className="mt-1 text-sm text-slate-500">Here is what is happening at {settings.clinicName} today.</p></div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => onNavigate("patients")} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><Users size={16}/> Patients</button>
        <button onClick={() => onNavigate("appointments")} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"><Plus size={17}/> Manage appointments</button>
      </div>
    </section>

    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Metric title="Total patients" value={patients.length.toLocaleString()} note="Patients registered in the system" icon={Users} color="bg-blue-50 text-blue-700"/>
      <Metric title="Appointments today" value={todayAppointments.length.toString()} note="Scheduled for today" icon={CalendarDays} color="bg-emerald-50 text-emerald-700"/>
      <Metric title="Registered doctors" value={doctors.length.toString()} note="Doctors in your hospital roster" icon={UserRound} color="bg-violet-50 text-violet-700"/>
      <Metric title="Bed occupancy" value={occupancy + "%"} note={occupied + " occupied out of " + beds.length + " beds"} icon={BedDouble} color="bg-amber-50 text-amber-700"/>
    </section>

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start justify-between"><div><h2 className="font-bold text-slate-900">Appointment activity</h2><p className="mt-1 text-xs text-slate-500">Daily appointments over the last 7 days</p></div><button onClick={() => onNavigate("appointments")} className="text-xs font-semibold text-blue-700">View schedule <ArrowRight size={13} className="inline"/></button></div>
        <div className="mt-4 flex gap-4 text-xs text-slate-500"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-blue-600"/> Appointments</span><span>Last 7 days</span></div>
        <svg viewBox="0 0 440 160" className="mt-3 h-48 w-full" role="img" aria-label="Appointments in the last seven days">
          {[34,80,126].map((y) => <line key={y} x1="28" x2="412" y1={y} y2={y} stroke="#e8eef5" strokeDasharray="4 5"/>)}
          <defs><linearGradient id="medflowArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".2"/><stop offset="100%" stopColor="#2563eb" stopOpacity="0"/></linearGradient></defs>
          <polygon points={area} fill="url(#medflowArea)"/><polyline points={points} fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
          {last7.map((d,i) => <g key={d.key}><circle cx={28+i*64} cy={126-d.count/max*92} r="5" fill="white" stroke="#2563eb" strokeWidth="3"/><text x={28+i*64} y="151" textAnchor="middle" fontSize="10" fill="#94a3b8">{d.label}</text></g>)}
        </svg>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start justify-between"><div><h2 className="font-bold text-slate-900">Financial overview</h2><p className="mt-1 text-xs text-slate-500">Invoice totals in current demo records</p></div><div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Wallet size={19}/></div></div>
        <p className="mt-5 text-2xl font-bold text-slate-900">{pkr(paid)}</p><p className="mt-1 text-xs text-slate-500">Paid revenue</p>
        <div className="mt-6 space-y-4">
          <div><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium text-slate-600">Paid invoices</span><b className="text-slate-800">{pkr(paid)}</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{width: (paid+pending ? paid/(paid+pending)*100 : 0) + "%"}}/></div></div>
          <div><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium text-slate-600">Pending payments</span><b className="text-slate-800">{pkr(pending)}</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{width: (paid+pending ? pending/(paid+pending)*100 : 0) + "%"}}/></div></div>
        </div>
        <button onClick={() => onNavigate("billing")} className="mt-6 text-xs font-semibold text-blue-700">Open billing <ArrowRight size={13} className="inline"/></button>
      </div>
    </section>

    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-bold text-slate-900">Recent appointments</h2><p className="mt-1 text-xs text-slate-500">Latest entries in the appointment book</p></div><button onClick={() => onNavigate("appointments")} className="text-xs font-semibold text-blue-700">View all</button></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[570px] text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-3">Patient</th><th className="px-4 py-3">Doctor</th><th className="px-4 py-3">Date</th><th className="px-5 py-3">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{recent.map((a,i) => <tr key={a.id} className="hover:bg-slate-50/70"><td className="px-5 py-3"><div className="flex items-center gap-3"><div className={"flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold " + ["bg-blue-50 text-blue-700","bg-violet-50 text-violet-700","bg-emerald-50 text-emerald-700"][i%3]}>{initials(a.patientName)}</div><div><p className="font-semibold text-slate-800">{a.patientName}</p><p className="text-xs text-slate-400">{a.specialty}</p></div></div></td><td className="px-4 py-3 text-slate-600">{a.doctorName}</td><td className="px-4 py-3 text-slate-500">{dateLabel(a.date)} <span className="text-xs text-slate-400">{a.timeSlot}</span></td><td className="px-5 py-3"><span className={"rounded-full px-2.5 py-1 text-[11px] font-semibold " + (a.status==="Completed" ? "bg-emerald-50 text-emerald-700" : a.status==="Cancelled" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700")}>{a.status}</span></td></tr>)}
          {recent.length===0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">No appointments recorded yet.</td></tr>}</tbody></table></div>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between"><div><h2 className="font-bold text-slate-900">Department coverage</h2><p className="mt-1 text-xs text-slate-500">Doctors by department</p></div><Activity size={18} className="text-blue-600"/></div>
        <div className="mt-5 space-y-4">{departments.map(([name,count],i) => <div key={name}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="truncate font-medium text-slate-600">{name}</span><b className="text-slate-800">{count} doctor{count===1?"":"s"}</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={"h-full rounded-full " + ["bg-blue-600","bg-cyan-500","bg-violet-500","bg-emerald-500","bg-amber-500"][i%5]} style={{width: count/deptTotal*100+"%"}}/></div></div>)}
          {departments.length===0 && <p className="py-8 text-center text-sm text-slate-400">No department data yet.</p>}</div>
        <button onClick={() => onNavigate("doctors")} className="mt-5 text-xs font-semibold text-blue-700">Manage doctors <ArrowRight size={13} className="inline"/></button>
      </div>
    </section>

    <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><BedDouble size={18} className="text-blue-600"/><h2 className="font-bold text-slate-900">Bed management</h2></div><button onClick={() => onNavigate("wards")} className="text-xs font-semibold text-blue-700">Manage</button></div>
        <div className="mt-5 flex items-center justify-between"><div><p className="text-3xl font-bold text-slate-900">{occupied}<span className="text-base font-medium text-slate-400">/{beds.length}</span></p><p className="mt-1 text-xs text-slate-500">Beds occupied</p></div><div className="relative h-16 w-16 rounded-full" style={{background: "conic-gradient(#2563eb "+occupancy+"%, #eaf0f7 0)"}}><div className="absolute inset-2 flex items-center justify-center rounded-full bg-white text-xs font-bold text-slate-700">{occupancy}%</div></div></div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-xl bg-emerald-50 p-2"><b className="text-emerald-700">{available}</b><p className="mt-1 text-emerald-700">Available</p></div><div className="rounded-xl bg-blue-50 p-2"><b className="text-blue-700">{occupied}</b><p className="mt-1 text-blue-700">Occupied</p></div><div className="rounded-xl bg-amber-50 p-2"><b className="text-amber-700">{maintenance}</b><p className="mt-1 text-amber-700">Service</p></div></div>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><Package size={18} className="text-amber-600"/><h2 className="font-bold text-slate-900">Pharmacy alerts</h2></div><button onClick={() => onNavigate("pharmacy")} className="text-xs font-semibold text-blue-700">Open</button></div>
        <div className="mt-4 rounded-xl bg-amber-50 p-3"><p className="text-lg font-bold text-amber-800">{lowStock.length} low-stock items</p><p className="text-xs text-amber-700">At or below reorder level</p></div>
        <div className="mt-3 space-y-2">{lowStock.slice(0,3).map((m)=><div key={m.id} className="flex justify-between gap-3 border-b border-slate-100 py-2 last:border-0"><span className="truncate text-xs text-slate-600">{m.name}</span><b className="shrink-0 text-xs text-rose-600">{m.stock} left</b></div>)}{lowStock.length===0 && <p className="py-4 text-center text-xs text-slate-400">All stock levels look healthy.</p>}</div>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><FlaskConical size={18} className="text-violet-600"/><h2 className="font-bold text-slate-900">Laboratory queue</h2></div><button onClick={() => onNavigate("pharmacy")} className="text-xs font-semibold text-blue-700">View lab</button></div>
        <div className="mt-4 rounded-xl bg-violet-50 p-3"><p className="text-lg font-bold text-violet-800">{pendingLabs.length} tests in progress</p><p className="text-xs text-violet-700">Pending or processing</p></div>
        <div className="mt-3 space-y-2">{pendingLabs.slice(0,3).map((l)=><div key={l.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0"><div className="min-w-0"><p className="truncate text-xs font-medium text-slate-600">{l.testName}</p><p className="text-[11px] text-slate-400">{l.patientName}</p></div><span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">{l.status}</span></div>)}{pendingLabs.length===0 && <p className="py-4 text-center text-xs text-slate-400">No pending lab tests.</p>}</div>
      </div>
    </section>
    <div className="flex flex-col justify-between gap-2 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-5 py-4 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><div className="rounded-xl bg-white p-2.5 text-blue-700 shadow-sm"><HeartPulse size={20}/></div><div><p className="text-sm font-bold text-slate-800">Hospital operations at a glance</p><p className="text-xs text-slate-500">Figures update from the current MedFlow demo records as you manage data.</p></div></div><span className="text-xs font-semibold text-slate-500">Demo environment</span></div>
  </div>;
}
