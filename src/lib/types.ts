export type Role = "patient" | "doctor" | "admin";

export type NavTab =
  | "dashboard"
  | "overview"
  | "appointments"
  | "patients"
  | "wards"
  | "pharmacy"
  | "billing"
  | "doctors"
  | "settings";

export type AppointmentStatus = "Scheduled" | "Completed" | "Cancelled";
export type InvoiceStatus = "Paid" | "Pending" | "Void";
export type PaymentMethod = "Cash" | "Card" | "Online";
export type BedStatus = "Available" | "Occupied" | "Maintenance";
export type LabStatus = "Pending" | "In Progress" | "Ready";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  department: string;
  qualification: string;
  experienceYears: number;
  fee: number;
  rating: number;
  patientsCount: number;
  availableDays: string[];
  slots: string[];
  avatarColor: string;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  allergies: string;
  lastVisit: string;
  patientType: "Outpatient" | "Inpatient";
}

export interface Appointment {
  patientId?: string;
  id: string;
  patientName: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  timeSlot: string;
  reason: string;
  status: AppointmentStatus;
  fee: number;
}

export interface Prescription {
  patientId?: string;
  doctorId?: string;
  id: string;
  appointmentId: string;
  patientName: string;
  doctorName: string;
  date: string;
  diagnosis: string;
  medications: string[];
  notes: string;
}

export interface Invoice {
  id: string;
  appointmentId: string;
  patientName: string;
  doctorName: string;
  category: "Consultation" | "Ward & ICU" | "Lab & Pharmacy";
  date: string;
  amount: number;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod;
}

export interface HospitalBed {
  id: string;
  bedNumber: string;
  wardName: string;
  department: string;
  status: BedStatus;
  patientName?: string;
  assignedDoctor?: string;
  admittedDate?: string;
  dailyRate: number;
}

export interface MedicineItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
}

export interface LabTestOrder {
  patientId?: string;
  doctorId?: string;
  id: string;
  patientName: string;
  doctorName: string;
  testName: string;
  department: string;
  date: string;
  cost: number;
  status: LabStatus;
}

export interface ClinicSettings {
  clinicName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
}
