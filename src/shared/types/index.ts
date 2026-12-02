export type Role = "patient" | "doctor" | "clinic";
export type Lang = "en" | "bn";

export interface User {
  id: string;
  role: Role;
  name: string;
  nameBn: string;
  phone: string;
  city: string;
  cityBn: string;
  avatarColor: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  nameBn: string;
  relation: string;
  relationBn: string;
  age: number;
}

export interface Patient extends User {
  role: "patient";
  age: number;
  gender: "male" | "female" | "other";
  bloodGroup: string;
  familyMembers: FamilyMember[];
}

export interface WeeklySlot {
  day: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  start: string; // "HH:mm"
  end: string;   // "HH:mm"
}

export interface Doctor extends User {
  role: "doctor";
  specialty: string;
  specialtyBn: string;
  degrees: string;
  experienceYears: number;
  languages: Lang[];
  fee: number;
  online: boolean;
  audioOnly: boolean;
  verified: boolean;
  rating: number;
  bio: string;
  bioBn: string;
  availability: WeeklySlot[];
}

export type ClinicKind = "pharmacy" | "lab" | "both";
export type ClinicPlan = "free" | "growth" | "pro";

export interface Clinic extends User {
  role: "clinic";
  kind: ClinicKind;
  address: string;
  addressBn: string;
  area: string;
  areaBn: string;
  hours: string;
  hoursBn: string;
  distanceKm: number;
  verified: boolean;
  emergencyReady: boolean;
  coldChain: boolean;
  plan: ClinicPlan;
}

export type AppointmentStatus =
  | "requested"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Appointment {
  id: string;
  patientId: string;
  familyMemberId?: string;
  doctorId: string;
  mode: "video" | "audio";
  slotStart: string; // ISO datetime
  symptoms: string;
  status: AppointmentStatus;
  notes?: string;
  prescriptionId?: string;
  createdAt: string;
}

export interface PrescriptionItem {
  medicine: string;
  dosage: string;
  days: number;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  items: PrescriptionItem[];
  advice: string;
  testsOrdered: string[]; // TestCatalogItem ids
  createdAt: string;
}

export interface TestCatalogItem {
  id: string;
  name: string;
  nameBn: string;
  category: string;
  categoryBn: string;
  price: number;
  sampleType: string;
  sampleTypeBn: string;
  fastingRequired: boolean;
}

export type TestOrderStatus =
  | "ordered"
  | "sample_assigned"
  | "sample_collected"
  | "report_ready";

export interface TestOrder {
  id: string;
  patientId: string;
  orderedBy: "patient" | "doctor";
  doctorId?: string;
  clinicId: string;
  testId: string;
  collection: "home" | "hub" | "lab";
  scheduledDate?: string;
  status: TestOrderStatus;
  reportUrl?: string;
  reportSummary?: string;
  createdAt: string;
}

export interface Medicine {
  id: string;
  brand: string;
  brandBn: string;
  generic: string;
  genericBn: string;
  strength: string;
  form: "Tablet" | "Capsule" | "Syrup" | "Injection" | "Sachet" | "Drop";
  formBn: string;
  price: number;
  coldChain?: boolean;
}

export interface StockItem {
  id: string;
  clinicId: string;
  medicineId: string;
  qty: number;
  price: number;
  updatedAt: string;
  expiryDate: string; // YYYY-MM-DD
  coldChain: boolean;
}

export type MedicineOrderStatus =
  | "placed"
  | "accepted"
  | "packed"
  | "out_for_delivery"
  | "ready_for_pickup"
  | "delivered"
  | "cancelled";

export interface MedicineOrder {
  id: string;
  patientId: string;
  clinicId: string;
  items: { stockId: string; medicineId: string; qty: number; unitPrice: number }[];
  fulfilment: "pickup" | "delivery";
  address?: string;
  payment: "cod" | "bkash_mock";
  trxId?: string;
  status: MedicineOrderStatus;
  createdAt: string;
}

export type EmergencyStatus =
  | "queued"
  | "matched"
  | "dispatching"
  | "delivered"
  | "cancelled";

export interface EmergencyRequest {
  id: string;
  patientId: string;
  type: "blood" | "medicine";
  bloodGroup?: string;
  bags?: number;
  medicineText?: string;
  place: string;
  urgency: "critical" | "high" | "normal";
  status: EmergencyStatus;
  matchedWith?: string;
  respondingClinicId?: string;
  createdAt: string;
}

export interface Donor {
  id: string;
  name: string;
  nameBn: string;
  bloodGroup: string;
  city: string;
  cityBn: string;
  area: string;
  areaBn: string;
  phone: string;
  lastDonated: string;
  available: boolean;
  verified: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  titleKey: string;
  bodyKey: string;
  params?: Record<string, string | number>;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface Session {
  userId: string;
  role: Role;
}

export interface CartItem {
  stockId: string;
  clinicId: string;
  medicineId: string;
  qty: number;
}

export interface UserPreferences {
  textSize: "normal" | "large";
  lowBandwidth: boolean;
}

export interface WorkspaceState {
  patients: Patient[];
  doctors: Doctor[];
  clinics: Clinic[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  testCatalog: TestCatalogItem[];
  testOrders: TestOrder[];
  medicines: Medicine[];
  stock: StockItem[];
  medicineOrders: MedicineOrder[];
  emergencies: EmergencyRequest[];
  donors: Donor[];
  notifications: Notification[];
  cart: CartItem[];
}
