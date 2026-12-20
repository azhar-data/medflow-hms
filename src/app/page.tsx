"use client";

import { useEffect, useRef, useState, useCallback } from "react";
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
import AccountManagement from "@/components/AccountManagement";
import { INITIAL_SETTINGS } from "@/lib/mock-data";
import { api, RequestError } from "@/lib/api";
import { HOME_TAB, ROLE_TABS } from "@/lib/access";
import type { SessionUser } from "@/server/auth";
import type {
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
} from "@/lib/types";

interface Workspace {
  user: SessionUser;
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  invoices: Invoice[];
  beds: HospitalBed[];
  medicines: MedicineItem[];
  labOrders: LabTestOrder[];
  settings: ClinicSettings;
}
const empty = {
  doctors: [],
  patients: [],
  appointments: [],
  prescriptions: [],
  invoices: [],
  beds: [],
  medicines: [],
  labOrders: [],
  settings: INITIAL_SETTINGS,
};

export default function Home() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState("");
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(
    null,
  );
  const refresh = useCallback(async () => {
    const data = await api<Workspace>("/api/bootstrap");
    setWorkspace(data);
    return data;
  }, []);
  const restore = useCallback(async () => {
    setLoading(true);
    setConnectionError("");
    try {
      const data = await refresh();
      setActiveTab(HOME_TAB[data.user.role]);
    } catch (err) {
      if (!(err instanceof RequestError && err.status === 401))
        setConnectionError(
          "Cannot connect to the workspace. Check that the database has been configured and migrated.",
        );
    } finally {
      setLoading(false);
    }
  }, [refresh]);
  useEffect(() => {
    void restore();
  }, [restore]);
  const {
    doctors,
    patients,
    appointments,
    prescriptions,
    invoices,
    beds,
    medicines,
    labOrders,
    settings,
  } = workspace || empty;
  const user = workspace?.user;
  const role = user?.role || "patient";
  const userName = user?.name || "";
  const navigate = (tab: NavTab) => {
    if (ROLE_TABS[role].includes(tab)) {
      setActiveTab(tab);
      window.scrollTo(0, 0);
    }
  };

  const mutate = async (
    action: string,
    payload: Record<string, unknown>,
  ): Promise<boolean> => {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setNotice(null);
    try {
      await api("/api/actions", { action, ...payload });
      try {
        await refresh();
        setNotice({ text: "Changes saved successfully.", error: false });
      } catch {
        setNotice({
          text: "Changes were saved, but the view could not refresh. Reload the page before continuing.",
          error: true,
        });
      }
      return true;
    } catch (err) {
      if (err instanceof RequestError && err.status === 401) setWorkspace(null);
      setNotice({
        text: err instanceof Error ? err.message : "Unable to save changes.",
        error: true,
      });
      return false;
    } finally {
      busy.current = false;
      setPending(false);
    }
  };
  const handleLogin = async () => {
    const data = await refresh();
    setActiveTab(HOME_TAB[data.user.role]);
    window.scrollTo(0, 0);
  };
  const handleSignOut = async () => {
    try {
      await api("/api/auth/logout", {});
      setWorkspace(null);
      setNotice(null);
    } catch (err) {
      if (err instanceof RequestError && err.status === 401) setWorkspace(null);
      else
        setNotice({
          text: "Sign out could not complete. Please try again.",
          error: true,
        });
    }
  };
  const handleAddDoctor = (
    data: Omit<Doctor, "id" | "rating" | "avatarColor" | "patientsCount">,
  ) => mutate("addDoctor", { data });
  const handleRemoveDoctor = (id: string) => mutate("removeDoctor", { id });
  const handleAddPatient = (data: Omit<Patient, "id" | "patientType">) =>
    mutate("addPatient", { data });
  const handleBookAppointment = (
    data: Omit<Appointment, "id" | "status">,
    paymentMethod: PaymentMethod,
  ) => mutate("bookAppointment", { data, paymentMethod });
  const handleUpdateStatus = (id: string, status: AppointmentStatus) =>
    mutate("updateStatus", { id, status });
  const handleAddPrescription = (data: Omit<Prescription, "id">) =>
    mutate("addPrescription", { data });
  const handleMarkPaid = (id: string) => mutate("markPaid", { id });
  const handleAdmitPatient = (
    bedId: string,
    patientId: string,
    doctorId: string,
  ) => mutate("admitPatient", { bedId, patientId, doctorId });
  const handleDischargePatient = (bedId: string) =>
    mutate("dischargePatient", { bedId });
  const handleToggleMaintenance = (bedId: string) =>
    mutate("toggleMaintenance", { bedId });
  const handleUpdateStock = (id: string, delta: number) =>
    mutate("updateStock", { id, delta });
  const handleAddMedicine = (data: Omit<MedicineItem, "id">) =>
    mutate("addMedicine", { data });
  const handleUpdateLabStatus = (id: string, status: LabStatus) =>
    mutate("updateLabStatus", { id, status });
  const handleAddLabOrder = (data: Omit<LabTestOrder, "id" | "status">) =>
    mutate("addLabOrder", { data });
  const handleSaveSettings = (data: ClinicSettings) =>
    mutate("saveSettings", { data });

  if (loading)
    return (
      <div className="min-h-screen grid place-items-center">
        <div role="status" className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-[3px] border-teal-100 border-t-teal-700" />
          <p className="text-sm text-slate-500">Opening your workspace…</p>
        </div>
      </div>
    );
  if (connectionError)
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div role="alert" className="max-w-md rounded-2xl bg-white border p-8">
          <h1 className="text-xl font-semibold">Workspace unavailable</h1>
          <p className="my-4 text-sm text-slate-600">{connectionError}</p>
          <button
            className="rounded-xl bg-teal-700 text-white px-5 py-2"
            onClick={() => void restore()}
          >
            Try again
          </button>
        </div>
      </div>
    );
  if (!user) return <LoginScreen onLogin={handleLogin} />;
  const scheduledCount = appointments.filter(
    (a) => a.status === "Scheduled",
  ).length;
  const pendingInvoicesCount = invoices.filter(
    (i) => i.status === "Pending",
  ).length;
  const availableBedsCount = beds.filter(
    (b) => b.status === "Available",
  ).length;
  const lowStockCount = medicines.filter(
    (m) => m.stock <= m.reorderLevel,
  ).length;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={navigate}
        settings={settings}
        role={role}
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
        {notice && (
          <div
            role={notice.error ? "alert" : "status"}
            className={`fixed bottom-5 left-4 right-4 md:left-auto md:w-[420px] z-[70] flex items-start justify-between gap-3 rounded-2xl border p-4 shadow-xl ${notice.error ? "bg-red-50 border-red-200 text-red-800" : "bg-emerald-50 border-emerald-200 text-emerald-900"}`}
          >
            <p className="text-sm">{notice.text}</p>
            <button
              aria-label="Dismiss notification"
              onClick={() => setNotice(null)}
            >
              ×
            </button>
          </div>
        )}
        {pending && (
          <div
            role="status"
            className="fixed top-0 left-0 right-0 z-[80] h-1 animate-pulse bg-teal-500"
          >
            <span className="sr-only">Saving changes</span>
          </div>
        )}
        <Navbar
          role={role}
          userName={userName}
          onSignOut={handleSignOut}
          activeTab={activeTab}
          onNavigateTab={navigate}
          onOpenMobileMenu={() => setMobileOpen(true)}
          doctors={doctors}
          patients={patients}
          appointments={appointments}
          invoices={invoices}
        />

        <main
          id="main-content"
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto"
        >
          <fieldset disabled={pending} className="min-w-0">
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
                onNavigate={navigate}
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
                patients={patients}
                currentPatientId={user.patientId}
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
                readOnly={role !== "admin"}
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
                doctors={
                  role === "doctor"
                    ? doctors.filter((d) => d.id === user.doctorId)
                    : doctors
                }
                patients={patients}
                onUpdateStock={handleUpdateStock}
                onAddMedicine={handleAddMedicine}
                onUpdateLabStatus={handleUpdateLabStatus}
                onAddLabOrder={handleAddLabOrder}
                readOnlyStock={role !== "admin"}
              />
            )}
            {activeTab === "billing" && (
              <BillingPortal
                invoices={invoices}
                settings={settings}
                onMarkPaid={handleMarkPaid}
                readOnly={role !== "admin"}
              />
            )}
            {activeTab === "settings" && (
              <>
                <SettingsPortal
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                />
                <AccountManagement doctors={doctors} patients={patients} />
              </>
            )}
          </fieldset>
        </main>
      </div>

      <HospitalChatbot
        doctors={doctors}
        beds={beds}
        medicines={medicines}
        appointments={appointments}
        invoices={invoices}
        settings={settings}
        onNavigateTab={navigate}
      />
    </div>
  );
}
