"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import LoginScreen from "@/components/LoginScreen";
import PatientPortal from "@/components/PatientPortal";
import DoctorPortal from "@/components/DoctorPortal";
import AdminPortal from "@/components/AdminPortal";
import AdminDashboard from "@/components/AdminDashboard";
import PatientsEMR from "@/components/PatientsEMR";
import BillingPortal from "@/components/BillingPortal";
import SettingsPortal from "@/components/SettingsPortal";
import WardsBedsPortal from "@/components/WardsBedsPortal";
import PharmacyLabPortal from "@/components/PharmacyLabPortal";
import HospitalChatbot from "@/components/HospitalChatbot";
import {
  INITIAL_APPOINTMENTS,
  INITIAL_BEDS,
  INITIAL_DOCTORS,
  INITIAL_INVOICES,
  INITIAL_LAB_ORDERS,
  INITIAL_MEDICINES,
  INITIAL_PATIENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_SETTINGS,
} from "@/lib/mock-data";
import {
  Appointment,
  AppointmentStatus,
  ClinicSettings,
  Doctor,
  HospitalBed,
  Invoice,
  LabStatus,
  LabTestOrder,
  MedicineItem,
  NavTab,
  Patient,
  PaymentMethod,
  Prescription,
  Role,
} from "@/lib/types";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("Hospital Administrator");
  const [role, setRole] = useState<Role>("admin");
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] =
    useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(
    INITIAL_PRESCRIPTIONS
  );
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [beds, setBeds] = useState<HospitalBed[]>(INITIAL_BEDS);
  const [medicines, setMedicines] =
    useState<MedicineItem[]>(INITIAL_MEDICINES);
  const [labOrders, setLabOrders] =
    useState<LabTestOrder[]>(INITIAL_LAB_ORDERS);
  const [settings, setSettings] = useState<ClinicSettings>(INITIAL_SETTINGS);

  useEffect(() => {
    const savedAuth = localStorage.getItem("medflow_auth_v2");
    if (savedAuth) {
      const parsed = JSON.parse(savedAuth) as {
        role: Role;
        userName: string;
      };
      setRole(parsed.role);
      setUserName(parsed.userName);
      setIsAuthenticated(true);
      if (parsed.role === "patient") setActiveTab("overview");
      if (parsed.role === "doctor") setActiveTab("appointments");
      if (parsed.role === "admin") setActiveTab("dashboard");
    }

    const savedDocs = localStorage.getItem("medflow_doctors_v2");
    const savedPatients = localStorage.getItem("medflow_patients_v2");
    const savedApts = localStorage.getItem("medflow_appointments_v2");
    const savedRx = localStorage.getItem("medflow_prescriptions_v2");
    const savedInv = localStorage.getItem("medflow_invoices_v2");
    const savedBeds = localStorage.getItem("medflow_beds_v2");
    const savedMeds = localStorage.getItem("medflow_medicines_v2");
    const savedLabs = localStorage.getItem("medflow_labs_v2");
    const savedSettings = localStorage.getItem("medflow_settings_v2");

    if (savedDocs) setDoctors(JSON.parse(savedDocs));
    if (savedPatients) setPatients(JSON.parse(savedPatients));
    if (savedApts) setAppointments(JSON.parse(savedApts));
    if (savedRx) setPrescriptions(JSON.parse(savedRx));
    if (savedInv) setInvoices(JSON.parse(savedInv));
    if (savedBeds) setBeds(JSON.parse(savedBeds));
    if (savedMeds) setMedicines(JSON.parse(savedMeds));
    if (savedLabs) setLabOrders(JSON.parse(savedLabs));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  const handleLogin = (nextRole: Role, nextName: string) => {
    setRole(nextRole);
    setUserName(nextName);
    setIsAuthenticated(true);
    localStorage.setItem(
      "medflow_auth_v2",
      JSON.stringify({ role: nextRole, userName: nextName })
    );
    if (nextRole === "patient") setActiveTab("overview");
    if (nextRole === "doctor") setActiveTab("appointments");
    if (nextRole === "admin") setActiveTab("dashboard");
  };

  const handleSignOut = () => {
    localStorage.removeItem("medflow_auth_v2");
    setIsAuthenticated(false);
  };

  const handleRoleChange = (nextRole: Role) => {
    const names: Record<Role, string> = {
      patient: "Ali Raza",
      doctor: "Dr. Ayesha Khan",
      admin: "Hospital Administrator",
    };
    setRole(nextRole);
    setUserName(names[nextRole]);
    localStorage.setItem(
      "medflow_auth_v2",
      JSON.stringify({ role: nextRole, userName: names[nextRole] })
    );
    if (nextRole === "patient") setActiveTab("overview");
    if (nextRole === "doctor") setActiveTab("appointments");
    if (nextRole === "admin") setActiveTab("dashboard");
  };

  const handleAddDoctor = (
    doc: Omit<Doctor, "id" | "rating" | "avatarColor" | "patientsCount">
  ) => {
    const newDoc: Doctor = {
      ...doc,
      id: `doc-${Date.now()}`,
      rating: 4.9,
      patientsCount: 150,
      avatarColor: "bg-[#0F766E]",
    };
    const next = [...doctors, newDoc];
    setDoctors(next);
    localStorage.setItem("medflow_doctors_v2", JSON.stringify(next));
  };

  const handleRemoveDoctor = (id: string) => {
    const next = doctors.filter((d) => d.id !== id);
    setDoctors(next);
    localStorage.setItem("medflow_doctors_v2", JSON.stringify(next));
  };

  const handleAddPatient = (p: Omit<Patient, "id" | "patientType">) => {
    const newPatient: Patient = {
      ...p,
      id: `pat-${Date.now()}`,
      patientType: "Outpatient",
    };
    const next = [newPatient, ...patients];
    setPatients(next);
    localStorage.setItem("medflow_patients_v2", JSON.stringify(next));
  };

  const handleBookAppointment = (
    apt: Omit<Appointment, "id" | "status">,
    paymentMethod: PaymentMethod
  ) => {
    const aptId = `apt-${Date.now()}`;
    const newApt: Appointment = {
      ...apt,
      id: aptId,
      status: "Scheduled",
    };
    const nextApts = [newApt, ...appointments];
    setAppointments(nextApts);
    localStorage.setItem("medflow_appointments_v2", JSON.stringify(nextApts));

    const newInvoice: Invoice = {
      id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      appointmentId: aptId,
      patientName: apt.patientName,
      doctorName: apt.doctorName,
      category: "Consultation",
      date: apt.date,
      amount: apt.fee,
      status: paymentMethod === "Cash" ? "Pending" : "Paid",
      paymentMethod,
    };
    const nextInv = [newInvoice, ...invoices];
    setInvoices(nextInv);
    localStorage.setItem("medflow_invoices_v2", JSON.stringify(nextInv));

    const exists = patients.some(
      (p) => p.name.toLowerCase() === apt.patientName.toLowerCase()
    );
    if (!exists) {
      const newPatient: Patient = {
        id: `pat-${Date.now()}`,
        name: apt.patientName,
        phone: apt.patientPhone,
        age: 28,
        gender: "Other",
        bloodGroup: "O+",
        allergies: "None",
        lastVisit: apt.date,
        patientType: "Outpatient",
      };
      const nextPatients = [newPatient, ...patients];
      setPatients(nextPatients);
      localStorage.setItem(
        "medflow_patients_v2",
        JSON.stringify(nextPatients)
      );
    }
  };

  const handleUpdateStatus = (id: string, status: AppointmentStatus) => {
    const next = appointments.map((a) => (a.id === id ? { ...a, status } : a));
    setAppointments(next);
    localStorage.setItem("medflow_appointments_v2", JSON.stringify(next));
  };

  const handleAddPrescription = (rx: Omit<Prescription, "id">) => {
    const newRx: Prescription = { ...rx, id: `rx-${Date.now()}` };
    const next = [newRx, ...prescriptions];
    setPrescriptions(next);
    localStorage.setItem("medflow_prescriptions_v2", JSON.stringify(next));
  };

  const handleMarkPaid = (id: string) => {
    const next = invoices.map((inv) =>
      inv.id === id ? { ...inv, status: "Paid" as const } : inv
    );
    setInvoices(next);
    localStorage.setItem("medflow_invoices_v2", JSON.stringify(next));
  };

  const handleAdmitPatient = (
    bedId: string,
    patientName: string,
    doctorName: string
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const targetBed = beds.find((b) => b.id === bedId);

    const nextBeds = beds.map((b) =>
      b.id === bedId
        ? {
            ...b,
            status: "Occupied" as const,
            patientName,
            assignedDoctor: doctorName,
            admittedDate: today,
          }
        : b
    );
    setBeds(nextBeds);
    localStorage.setItem("medflow_beds_v2", JSON.stringify(nextBeds));

    if (targetBed) {
      const wardInvoice: Invoice = {
        id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
        appointmentId: bedId,
        patientName,
        doctorName,
        category: "Ward & ICU",
        date: today,
        amount: targetBed.dailyRate,
        status: "Pending",
        paymentMethod: "Card",
      };
      const nextInv = [wardInvoice, ...invoices];
      setInvoices(nextInv);
      localStorage.setItem("medflow_invoices_v2", JSON.stringify(nextInv));
    }
  };

  const handleDischargePatient = (bedId: string) => {
    const nextBeds = beds.map((b) =>
      b.id === bedId
        ? {
            ...b,
            status: "Available" as const,
            patientName: undefined,
            assignedDoctor: undefined,
            admittedDate: undefined,
          }
        : b
    );
    setBeds(nextBeds);
    localStorage.setItem("medflow_beds_v2", JSON.stringify(nextBeds));
  };

  const handleToggleMaintenance = (bedId: string) => {
    const nextBeds = beds.map((b) =>
      b.id === bedId
        ? {
            ...b,
            status:
              b.status === "Maintenance"
                ? ("Available" as const)
                : ("Maintenance" as const),
          }
        : b
    );
    setBeds(nextBeds);
    localStorage.setItem("medflow_beds_v2", JSON.stringify(nextBeds));
  };

  const handleUpdateStock = (id: string, delta: number) => {
    const next = medicines.map((m) =>
      m.id === id ? { ...m, stock: Math.max(0, m.stock + delta) } : m
    );
    setMedicines(next);
    localStorage.setItem("medflow_medicines_v2", JSON.stringify(next));
  };

  const handleAddMedicine = (med: Omit<MedicineItem, "id">) => {
    const newMed: MedicineItem = { ...med, id: `med-${Date.now()}` };
    const next = [newMed, ...medicines];
    setMedicines(next);
    localStorage.setItem("medflow_medicines_v2", JSON.stringify(next));
  };

  const handleUpdateLabStatus = (id: string, status: LabStatus) => {
    const next = labOrders.map((l) => (l.id === id ? { ...l, status } : l));
    setLabOrders(next);
    localStorage.setItem("medflow_labs_v2", JSON.stringify(next));
  };

  const handleAddLabOrder = (order: Omit<LabTestOrder, "id" | "status">) => {
    const labId = `LAB-${Math.floor(510 + Math.random() * 480)}`;
    const newOrder: LabTestOrder = { ...order, id: labId, status: "Pending" };
    const nextLabs = [newOrder, ...labOrders];
    setLabOrders(nextLabs);
    localStorage.setItem("medflow_labs_v2", JSON.stringify(nextLabs));

    const labInvoice: Invoice = {
      id: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      appointmentId: labId,
      patientName: order.patientName,
      doctorName: order.doctorName,
      category: "Lab & Pharmacy",
      date: order.date,
      amount: order.cost,
      status: "Pending",
      paymentMethod: "Cash",
    };
    const nextInv = [labInvoice, ...invoices];
    setInvoices(nextInv);
    localStorage.setItem("medflow_invoices_v2", JSON.stringify(nextInv));
  };

  const handleSaveSettings = (next: ClinicSettings) => {
    setSettings(next);
    localStorage.setItem("medflow_settings_v2", JSON.stringify(next));
  };

  const handleResetDemoData = () => {
    [
      "medflow_doctors_v2",
      "medflow_patients_v2",
      "medflow_appointments_v2",
      "medflow_prescriptions_v2",
      "medflow_invoices_v2",
      "medflow_beds_v2",
      "medflow_medicines_v2",
      "medflow_labs_v2",
      "medflow_settings_v2",
    ].forEach((k) => localStorage.removeItem(k));

    setDoctors(INITIAL_DOCTORS);
    setPatients(INITIAL_PATIENTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setPrescriptions(INITIAL_PRESCRIPTIONS);
    setInvoices(INITIAL_INVOICES);
    setBeds(INITIAL_BEDS);
    setMedicines(INITIAL_MEDICINES);
    setLabOrders(INITIAL_LAB_ORDERS);
    setSettings(INITIAL_SETTINGS);
  };

  if (!isAuthenticated) {
    return <LoginScreen settings={settings} onLogin={handleLogin} />;
  }

  const scheduledCount = appointments.filter(
    (a) => a.status === "Scheduled"
  ).length;
  const pendingInvoicesCount = invoices.filter(
    (i) => i.status === "Pending"
  ).length;
  const availableBedsCount = beds.filter(
    (b) => b.status === "Available"
  ).length;
  const lowStockCount = medicines.filter(
    (m) => m.stock <= m.reorderLevel
  ).length;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        scheduledCount={scheduledCount}
        pendingInvoicesCount={pendingInvoicesCount}
        patientsCount={patients.length}
        availableBedsCount={availableBedsCount}
        lowStockCount={lowStockCount}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          role={role}
          userName={userName}
          onChangeRole={handleRoleChange}
          onSignOut={handleSignOut}
          activeTab={activeTab}
          onNavigateTab={setActiveTab}
          onOpenMobileMenu={() => setMobileOpen(true)}
          doctors={doctors}
          patients={patients}
          appointments={appointments}
          invoices={invoices}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === "dashboard" && (
            <AdminDashboard
              doctors={doctors}
              patients={patients}
              appointments={appointments}
              beds={beds}
              invoices={invoices}
              medicines={medicines}
              labOrders={labOrders}
              settings={settings}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === "doctors" && (
            <AdminPortal
              doctors={doctors}
              appointments={appointments}
              invoices={invoices}
              beds={beds}
              onAddDoctor={handleAddDoctor}
              onRemoveDoctor={handleRemoveDoctor}
            />
          )}
          {activeTab === "overview" && (
            <PatientPortal
              doctors={doctors}
              appointments={appointments}
              prescriptions={prescriptions}
              settings={settings}
              onBookAppointment={handleBookAppointment}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
          {activeTab === "appointments" && (
            <DoctorPortal
              doctors={doctors}
              appointments={appointments}
              onUpdateStatus={handleUpdateStatus}
              onAddPrescription={handleAddPrescription}
            />
          )}
          {activeTab === "patients" && (
            <PatientsEMR
              patients={patients}
              appointments={appointments}
              prescriptions={prescriptions}
              onAddPatient={(p) => handleAddPatient(p)}
            />
          )}
          {activeTab === "wards" && (
            <WardsBedsPortal
              beds={beds}
              doctors={doctors}
              patients={patients}
              onAdmitPatient={handleAdmitPatient}
              onDischargePatient={handleDischargePatient}
              onToggleMaintenance={handleToggleMaintenance}
            />
          )}
          {activeTab === "pharmacy" && (
            <PharmacyLabPortal
              medicines={medicines}
              labOrders={labOrders}
              doctors={doctors}
              patients={patients}
              onUpdateStock={handleUpdateStock}
              onAddMedicine={handleAddMedicine}
              onUpdateLabStatus={handleUpdateLabStatus}
              onAddLabOrder={handleAddLabOrder}
            />
          )}
          {activeTab === "billing" && (
            <BillingPortal
              invoices={invoices}
              settings={settings}
              onMarkPaid={handleMarkPaid}
            />
          )}
          {activeTab === "settings" && (
            <SettingsPortal
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      <HospitalChatbot
        doctors={doctors}
        beds={beds}
        medicines={medicines}
        appointments={appointments}
        invoices={invoices}
        settings={settings}
        onNavigateTab={setActiveTab}
      />
    </div>
  );
}
