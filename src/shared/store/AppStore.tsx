import React, { createContext, useCallback, useContext, useEffect, useReducer, useState } from "react";
import { PREFS_STORAGE_KEY, SESSION_STORAGE_KEY, STORAGE_KEY } from "../../config/app";
import { createSeedWorkspaceState, DEMO_ACCOUNTS } from "../../data/seed";
import {
  Appointment,
  AppointmentStatus,
  CartItem,
  Clinic,
  ClinicKind,
  ClinicPlan,
  Doctor,
  EmergencyRequest,
  EmergencyStatus,
  FamilyMember,
  Lang,
  MedicineOrder,
  MedicineOrderStatus,
  Notification,
  Patient,
  Prescription,
  PrescriptionItem,
  Rating,
  Role,
  Session,
  StockItem,
  TestOrder,
  TestOrderStatus,
  UserPreferences,
  WeeklySlot,
  WorkspaceState,
} from "../types";
import { generateId } from "../utils/format";

export interface ToastItem {
  id: string;
  message: string;
  tone: "info" | "success" | "warning" | "error";
}

type Action =
  | { type: "RESET_WORKSPACE" }
  | { type: "SIGNUP_PATIENT"; patient: Patient }
  | { type: "SIGNUP_DOCTOR"; doctor: Doctor }
  | { type: "SIGNUP_CLINIC"; clinic: Clinic }
  | { type: "ADD_FAMILY_MEMBER"; patientId: string; member: FamilyMember }
  | { type: "REMOVE_FAMILY_MEMBER"; patientId: string; memberId: string }
  | { type: "BOOK_APPOINTMENT"; appointment: Appointment; notification: Notification }
  | { type: "UPDATE_APPOINTMENT_STATUS"; appointmentId: string; status: AppointmentStatus; notification?: Notification }
  | { type: "RESCHEDULE_APPOINTMENT"; appointmentId: string; slotStart: string; notification?: Notification }
  | {
      type: "COMPLETE_CONSULTATION";
      appointmentId: string;
      notes: string;
      prescription: Prescription;
      testOrders: TestOrder[];
      notifications: Notification[];
    }
  | {
      type: "UPDATE_PRESCRIPTION_NOTES";
      prescriptionId: string;
      diagnosis: string;
      clinicalNotes: string;
      followUpPlan?: string;
      conditionTags: string[];
      includeNotesInPatientCopy: boolean;
      notesEditedAt: string;
    }
  | { type: "RATE_APPOINTMENT"; rating: Rating; notification?: Notification }
  | {
      type: "UPDATE_DOCTOR_AVAILABILITY";
      doctorId: string;
      fee: number;
      online: boolean;
      audioOnly: boolean;
      languages: Lang[];
      availability: WeeklySlot[];
    }
  | { type: "ORDER_TEST"; testOrder: TestOrder; notification: Notification }
  | {
      type: "ADVANCE_TEST_STATUS";
      testOrderId: string;
      status: TestOrderStatus;
      reportUrl?: string;
      reportSummary?: string;
      notifications: Notification[];
    }
  | { type: "ADD_TO_CART"; item: CartItem; replaceClinic?: boolean }
  | { type: "SET_CART_ITEMS"; items: CartItem[] }
  | { type: "UPDATE_CART_QTY"; stockId: string; qty: number }
  | { type: "REMOVE_FROM_CART"; stockId: string }
  | { type: "CLEAR_CART" }
  | { type: "PLACE_MEDICINE_ORDER"; order: MedicineOrder; notification: Notification }
  | { type: "UPDATE_MEDICINE_ORDER_STATUS"; orderId: string; status: MedicineOrderStatus; notification: Notification }
  | { type: "UPDATE_STOCK_ITEM"; stockId: string; qty: number; price: number }
  | { type: "ADD_STOCK_ITEM"; stockItem: StockItem }
  | { type: "REMOVE_STOCK_ITEM"; stockId: string }
  | { type: "IMPORT_STOCK_ITEMS"; items: StockItem[] }
  | {
      type: "UPDATE_CLINIC_PROFILE";
      clinicId: string;
      emergencyReady: boolean;
      coldChain: boolean;
      hours: string;
      hoursBn: string;
    }
  | { type: "UPGRADE_CLINIC_PLAN"; clinicId: string; plan: ClinicPlan }
  | { type: "CREATE_EMERGENCY"; request: EmergencyRequest; notifications: Notification[] }
  | {
      type: "UPDATE_EMERGENCY";
      emergencyId: string;
      status: EmergencyStatus;
      respondingClinicId?: string;
      matchedWith?: string;
      notification: Notification;
    }
  | { type: "MARK_NOTIFICATION_READ"; notificationId: string }
  | { type: "MARK_ALL_NOTIFICATIONS_READ"; userId: string };

function workspaceReducer(state: WorkspaceState, action: Action): WorkspaceState {
  switch (action.type) {
    case "RESET_WORKSPACE":
      return createSeedWorkspaceState();

    case "SIGNUP_PATIENT":
      return { ...state, patients: [action.patient, ...state.patients] };

    case "SIGNUP_DOCTOR":
      return { ...state, doctors: [action.doctor, ...state.doctors] };

    case "SIGNUP_CLINIC":
      return { ...state, clinics: [action.clinic, ...state.clinics] };

    case "ADD_FAMILY_MEMBER":
      return {
        ...state,
        patients: state.patients.map((p) =>
          p.id === action.patientId ? { ...p, familyMembers: [...p.familyMembers, action.member] } : p
        ),
      };

    case "REMOVE_FAMILY_MEMBER":
      return {
        ...state,
        patients: state.patients.map((p) =>
          p.id === action.patientId
            ? { ...p, familyMembers: p.familyMembers.filter((m) => m.id !== action.memberId) }
            : p
        ),
      };

    case "BOOK_APPOINTMENT":
      return {
        ...state,
        appointments: [action.appointment, ...state.appointments],
        notifications: [action.notification, ...state.notifications],
      };

    case "UPDATE_APPOINTMENT_STATUS":
      return {
        ...state,
        appointments: state.appointments.map((a) =>
          a.id === action.appointmentId ? { ...a, status: action.status } : a
        ),
        notifications: action.notification ? [action.notification, ...state.notifications] : state.notifications,
      };

    case "RESCHEDULE_APPOINTMENT":
      return {
        ...state,
        appointments: state.appointments.map((a) =>
          a.id === action.appointmentId ? { ...a, slotStart: action.slotStart } : a
        ),
        notifications: action.notification ? [action.notification, ...state.notifications] : state.notifications,
      };

    case "COMPLETE_CONSULTATION":
      return {
        ...state,
        appointments: state.appointments.map((a) =>
          a.id === action.appointmentId
            ? { ...a, status: "completed", notes: action.notes, prescriptionId: action.prescription.id }
            : a
        ),
        prescriptions: [action.prescription, ...state.prescriptions],
        testOrders: [...action.testOrders, ...state.testOrders],
        notifications: [...action.notifications, ...state.notifications],
      };

    case "UPDATE_PRESCRIPTION_NOTES":
      return {
        ...state,
        prescriptions: state.prescriptions.map((rx) =>
          rx.id === action.prescriptionId
            ? {
                ...rx,
                diagnosis: action.diagnosis,
                diagnosisBn: undefined,
                clinicalNotes: action.clinicalNotes,
                clinicalNotesBn: undefined,
                followUpPlan: action.followUpPlan,
                followUpPlanBn: undefined,
                conditionTags: action.conditionTags,
                includeNotesInPatientCopy: action.includeNotesInPatientCopy,
                notesEditedAt: action.notesEditedAt,
                isSampleSeed: false,
              }
            : rx
        ),
      };

    case "RATE_APPOINTMENT": {
      const exists = state.ratings.some((r) => r.appointmentId === action.rating.appointmentId);
      const ratings = exists
        ? state.ratings.map((r) => (r.appointmentId === action.rating.appointmentId ? action.rating : r))
        : [action.rating, ...state.ratings];
      return {
        ...state,
        ratings,
        notifications: action.notification ? [action.notification, ...state.notifications] : state.notifications,
      };
    }

    case "UPDATE_DOCTOR_AVAILABILITY":
      return {
        ...state,
        doctors: state.doctors.map((d) =>
          d.id === action.doctorId
            ? {
                ...d,
                fee: action.fee,
                online: action.online,
                audioOnly: action.audioOnly,
                languages: action.languages,
                availability: action.availability,
              }
            : d
        ),
      };

    case "ORDER_TEST":
      return {
        ...state,
        testOrders: [action.testOrder, ...state.testOrders],
        notifications: [action.notification, ...state.notifications],
      };

    case "ADVANCE_TEST_STATUS":
      return {
        ...state,
        testOrders: state.testOrders.map((to) =>
          to.id === action.testOrderId
            ? {
                ...to,
                status: action.status,
                reportUrl: action.reportUrl ?? to.reportUrl,
                reportSummary: action.reportSummary ?? to.reportSummary,
              }
            : to
        ),
        notifications: [...action.notifications, ...state.notifications],
      };

    case "ADD_TO_CART": {
      const baseCart = action.replaceClinic ? [] : state.cart;
      const existing = baseCart.find((c) => c.stockId === action.item.stockId);
      const stockRow = state.stock.find((s) => s.id === action.item.stockId);
      const maxQty = stockRow ? stockRow.qty : 99;
      if (existing) {
        return {
          ...state,
          cart: baseCart.map((c) =>
            c.stockId === action.item.stockId ? { ...c, qty: Math.min(maxQty, c.qty + action.item.qty) } : c
          ),
        };
      }
      return {
        ...state,
        cart: [...baseCart, { ...action.item, qty: Math.min(maxQty, action.item.qty) }],
      };
    }

    case "SET_CART_ITEMS":
      return { ...state, cart: action.items };

    case "UPDATE_CART_QTY": {
      if (action.qty <= 0) {
        return { ...state, cart: state.cart.filter((c) => c.stockId !== action.stockId) };
      }
      const stockRow = state.stock.find((s) => s.id === action.stockId);
      const maxQty = stockRow ? stockRow.qty : action.qty;
      return {
        ...state,
        cart: state.cart.map((c) =>
          c.stockId === action.stockId ? { ...c, qty: Math.min(maxQty, action.qty) } : c
        ),
      };
    }

    case "REMOVE_FROM_CART":
      return { ...state, cart: state.cart.filter((c) => c.stockId !== action.stockId) };

    case "CLEAR_CART":
      return { ...state, cart: [] };

    case "PLACE_MEDICINE_ORDER": {
      const nowIso = new Date().toISOString();
      const updatedStock = state.stock.map((s) => {
        const ordered = action.order.items.find((i) => i.stockId === s.id);
        if (!ordered) return s;
        return {
          ...s,
          qty: Math.max(0, s.qty - ordered.qty),
          updatedAt: nowIso,
        };
      });
      return {
        ...state,
        stock: updatedStock,
        medicineOrders: [action.order, ...state.medicineOrders],
        notifications: [action.notification, ...state.notifications],
        cart: [],
      };
    }

    case "UPDATE_MEDICINE_ORDER_STATUS": {
      const targetOrder = state.medicineOrders.find((o) => o.id === action.orderId);
      let updatedStock = state.stock;
      if (targetOrder && targetOrder.status !== "cancelled" && action.status === "cancelled") {
        const nowIso = new Date().toISOString();
        updatedStock = state.stock.map((s) => {
          const item = targetOrder.items.find((i) => i.stockId === s.id);
          if (!item) return s;
          return { ...s, qty: s.qty + item.qty, updatedAt: nowIso };
        });
      }
      return {
        ...state,
        stock: updatedStock,
        medicineOrders: state.medicineOrders.map((o) =>
          o.id === action.orderId ? { ...o, status: action.status } : o
        ),
        notifications: [action.notification, ...state.notifications],
      };
    }

    case "UPDATE_STOCK_ITEM":
      return {
        ...state,
        stock: state.stock.map((s) =>
          s.id === action.stockId
            ? {
                ...s,
                qty: Math.max(0, action.qty),
                price: Math.max(1, action.price),
                updatedAt: new Date().toISOString(),
              }
            : s
        ),
      };

    case "ADD_STOCK_ITEM":
      return { ...state, stock: [action.stockItem, ...state.stock] };

    case "REMOVE_STOCK_ITEM":
      return {
        ...state,
        stock: state.stock.filter((s) => s.id !== action.stockId),
        cart: state.cart.filter((c) => c.stockId !== action.stockId),
      };

    case "IMPORT_STOCK_ITEMS":
      return { ...state, stock: [...action.items, ...state.stock] };

    case "UPDATE_CLINIC_PROFILE":
      return {
        ...state,
        clinics: state.clinics.map((c) =>
          c.id === action.clinicId
            ? {
                ...c,
                emergencyReady: action.emergencyReady,
                coldChain: action.coldChain,
                hours: action.hours,
                hoursBn: action.hoursBn,
              }
            : c
        ),
      };

    case "UPGRADE_CLINIC_PLAN":
      return {
        ...state,
        clinics: state.clinics.map((c) => (c.id === action.clinicId ? { ...c, plan: action.plan } : c)),
      };

    case "CREATE_EMERGENCY":
      return {
        ...state,
        emergencies: [action.request, ...state.emergencies],
        notifications: [...action.notifications, ...state.notifications],
      };

    case "UPDATE_EMERGENCY":
      return {
        ...state,
        emergencies: state.emergencies.map((e) =>
          e.id === action.emergencyId
            ? {
                ...e,
                status: action.status,
                respondingClinicId: action.respondingClinicId ?? e.respondingClinicId,
                matchedWith: action.matchedWith ?? e.matchedWith,
              }
            : e
        ),
        notifications: [action.notification, ...state.notifications],
      };

    case "MARK_NOTIFICATION_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.notificationId ? { ...n, read: true } : n
        ),
      };

    case "MARK_ALL_NOTIFICATIONS_READ":
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.userId === action.userId ? { ...n, read: true } : n
        ),
      };

    default:
      return state;
  }
}

function loadInitialWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (
        parsed &&
        Array.isArray(parsed.patients) &&
        Array.isArray(parsed.doctors) &&
        Array.isArray(parsed.clinics) &&
        Array.isArray(parsed.ratings)
      ) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  return createSeedWorkspaceState();
}

function loadInitialSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Session;
      if (parsed && parsed.userId && parsed.role) return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

function loadInitialPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserPreferences;
      if (parsed && (parsed.textSize === "normal" || parsed.textSize === "large")) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return { textSize: "normal", lowBandwidth: false };
}

interface AppStoreContextValue {
  state: WorkspaceState;
  session: Session | null;
  prefs: UserPreferences;
  toasts: ToastItem[];
  showToast: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: (id: string) => void;
  setPrefs: (next: Partial<UserPreferences>) => void;
  currentPatient: Patient | null;
  currentDoctor: Doctor | null;
  currentClinic: Clinic | null;
  loginWithRole: (role: Role, phone: string) => Session;
  loginDemoAccount: (role: Role) => Session;
  signupPatient: (input: { name: string; phone: string; city: string; age: number; bloodGroup: string }) => Session;
  signupDoctor: (input: { name: string; phone: string; city: string; specialty: string; degrees: string; fee: number }) => Session;
  signupClinic: (input: { name: string; phone: string; city: string; kind: ClinicKind; address: string; area: string }) => Session;
  logout: () => void;
  switchDemoRole: (role: Role) => Session;
  resetSampleData: () => void;
  addFamilyMember: (patientId: string, member: Omit<FamilyMember, "id">) => void;
  removeFamilyMember: (patientId: string, memberId: string) => void;
  bookAppointment: (input: {
    patientId: string;
    familyMemberId?: string;
    doctorId: string;
    mode: "video" | "audio";
    slotStart: string;
    symptoms: string;
  }) => Appointment;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  rescheduleAppointment: (appointmentId: string, slotStart: string) => void;
  completeConsultation: (input: {
    appointmentId: string;
    notes: string;
    diagnosis: string;
    clinicalNotes: string;
    followUpPlan?: string;
    conditionTags?: string[];
    includeNotesInPatientCopy: boolean;
    items: PrescriptionItem[];
    advice: string;
    testIds: string[];
    clinicId: string;
    followUpDate?: string;
  }) => Prescription | undefined;
  updatePrescriptionNotes: (input: {
    prescriptionId: string;
    doctorId: string;
    diagnosis: string;
    clinicalNotes: string;
    followUpPlan?: string;
    conditionTags: string[];
    includeNotesInPatientCopy: boolean;
  }) => boolean;
  rateAppointment: (input: {
    appointmentId: string;
    stars: number;
    tags?: string[];
    comment?: string;
  }) => Rating | undefined;
  getDoctorStats: (doctorId: string) => { ratingAvg: number; ratingCount: number; patientsTreated: number };
  updateDoctorAvailability: (input: {
    doctorId: string;
    fee: number;
    online: boolean;
    audioOnly: boolean;
    languages: Lang[];
    availability: WeeklySlot[];
  }) => void;
  orderTest: (input: {
    patientId: string;
    orderedBy: "patient" | "doctor";
    doctorId?: string;
    clinicId: string;
    testId: string;
    collection: "home" | "hub" | "lab";
    scheduledDate?: string;
  }) => void;
  advanceTestStatus: (testOrderId: string, status: TestOrderStatus, reportUrl?: string, reportSummary?: string) => void;
  addToCart: (stockItem: StockItem, qty?: number, replaceClinic?: boolean) => "added" | "clinic_conflict" | "out_of_stock";
  updateCartQty: (stockId: string, qty: number) => void;
  removeFromCart: (stockId: string) => void;
  clearCart: () => void;
  prefillCartFromPrescription: (prescription: Prescription) => { matchedCount: number; clinicName?: string };
  placeMedicineOrder: (input: {
    patientId: string;
    fulfilment: "pickup" | "delivery";
    address?: string;
    payment: "cod" | "bkash_mock";
    trxId?: string;
  }) => boolean;
  advanceMedicineOrderStatus: (orderId: string, status: MedicineOrderStatus) => void;
  updateStockItem: (stockId: string, qty: number, price: number) => void;
  addStockItem: (input: { clinicId: string; medicineId: string; qty: number; price: number; expiryDate: string; coldChain: boolean }) => void;
  removeStockItem: (stockId: string) => void;
  importStockItems: (clinicId: string, rows: { medicineId: string; qty: number; price: number; expiryDate: string; coldChain: boolean }[]) => void;
  updateClinicProfile: (input: { clinicId: string; emergencyReady: boolean; coldChain: boolean; hours: string; hoursBn: string }) => void;
  upgradeClinicPlan: (clinicId: string, plan: ClinicPlan) => void;
  createEmergencyRequest: (input: {
    patientId: string;
    type: "blood" | "medicine";
    bloodGroup?: string;
    bags?: number;
    medicineText?: string;
    place: string;
    urgency: "critical" | "high" | "normal";
  }) => void;
  respondEmergencyRequest: (emergencyId: string, clinicId: string, matchedWith: string) => void;
  advanceEmergencyStatus: (emergencyId: string, status: EmergencyStatus) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (userId: string) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(workspaceReducer, undefined, loadInitialWorkspace);
  const [session, setSession] = useState<Session | null>(loadInitialSession);
  const [prefs, setPrefsState] = useState<UserPreferences>(loadInitialPrefs);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle("reading-large", prefs.textSize === "large");
  }, [prefs]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastItem["tone"] = "info") => {
      const id = generateId("toast");
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const setPrefs = useCallback((next: Partial<UserPreferences>) => {
    setPrefsState((prev) => ({ ...prev, ...next }));
  }, []);

  const currentPatient =
    session?.role === "patient" ? state.patients.find((p) => p.id === session.userId) ?? state.patients[0] : null;
  const currentDoctor =
    session?.role === "doctor" ? state.doctors.find((d) => d.id === session.userId) ?? state.doctors[0] : null;
  const currentClinic =
    session?.role === "clinic" ? state.clinics.find((c) => c.id === session.userId) ?? state.clinics[0] : null;

  const loginDemoAccount = useCallback((role: Role): Session => {
    const next: Session = { userId: DEMO_ACCOUNTS[role].userId, role };
    setSession(next);
    return next;
  }, []);

  const loginWithRole = useCallback(
    (role: Role, phone: string): Session => {
      const cleaned = phone.replace(/[\s-]/g, "");
      if (role === "patient") {
        const match = state.patients.find((p) => p.phone === cleaned);
        const next: Session = { userId: match ? match.id : DEMO_ACCOUNTS.patient.userId, role };
        setSession(next);
        return next;
      }
      if (role === "doctor") {
        const match = state.doctors.find((d) => d.phone === cleaned);
        const next: Session = { userId: match ? match.id : DEMO_ACCOUNTS.doctor.userId, role };
        setSession(next);
        return next;
      }
      const match = state.clinics.find((c) => c.phone === cleaned);
      const next: Session = { userId: match ? match.id : DEMO_ACCOUNTS.clinic.userId, role };
      setSession(next);
      return next;
    },
    [state.patients, state.doctors, state.clinics]
  );

  const signupPatient = useCallback(
    (input: { name: string; phone: string; city: string; age: number; bloodGroup: string }): Session => {
      const patient: Patient = {
        id: generateId("patient"),
        role: "patient",
        name: input.name.trim(),
        nameBn: input.name.trim(),
        phone: input.phone.trim(),
        city: input.city,
        cityBn: input.city,
        avatarColor: "#0d9488",
        age: input.age,
        gender: "other",
        bloodGroup: input.bloodGroup,
        familyMembers: [],
      };
      dispatch({ type: "SIGNUP_PATIENT", patient });
      const next: Session = { userId: patient.id, role: "patient" };
      setSession(next);
      return next;
    },
    []
  );

  const signupDoctor = useCallback(
    (input: { name: string; phone: string; city: string; specialty: string; degrees: string; fee: number }): Session => {
      const doctor: Doctor = {
        id: generateId("doctor"),
        role: "doctor",
        name: input.name.trim(),
        nameBn: input.name.trim(),
        phone: input.phone.trim(),
        city: input.city,
        cityBn: input.city,
        avatarColor: "#4338ca",
        specialty: input.specialty,
        specialtyBn: input.specialty,
        degrees: input.degrees.trim() || "MBBS",
        regNo: `BMDC-A-${Math.floor(10000 + Math.random() * 89999)}`,
        experienceYears: 5,
        languages: ["bn", "en"],
        fee: input.fee,
        online: true,
        audioOnly: true,
        verified: true,
        seedRatingSum: 0,
        seedRatingCount: 0,
        seedPatientsTreated: 0,
        bio: "Regional telemedicine specialist registered on Swastho Setu.",
        bioBn: "স্বাস্থ্য সেতুতে নিবন্ধিত আঞ্চলিক টেলিমেডিসিন বিশেষজ্ঞ।",
        availability: [
          { day: 0, start: "10:00", end: "14:00" },
          { day: 2, start: "16:00", end: "20:00" },
          { day: 4, start: "16:00", end: "20:00" },
        ],
      };
      dispatch({ type: "SIGNUP_DOCTOR", doctor });
      const next: Session = { userId: doctor.id, role: "doctor" };
      setSession(next);
      return next;
    },
    []
  );

  const signupClinic = useCallback(
    (input: { name: string; phone: string; city: string; kind: ClinicKind; address: string; area: string }): Session => {
      const clinic: Clinic = {
        id: generateId("clinic"),
        role: "clinic",
        name: input.name.trim(),
        nameBn: input.name.trim(),
        phone: input.phone.trim(),
        city: input.city,
        cityBn: input.city,
        avatarColor: "#d97706",
        kind: input.kind,
        address: input.address.trim(),
        addressBn: input.address.trim(),
        area: input.area.trim(),
        areaBn: input.area.trim(),
        hours: "8:00 AM – 11:00 PM",
        hoursBn: "সকাল ৮:০০ – রাত ১১:০০",
        distanceKm: 1.5,
        verified: true,
        emergencyReady: true,
        coldChain: false,
        plan: "free",
      };
      dispatch({ type: "SIGNUP_CLINIC", clinic });
      const next: Session = { userId: clinic.id, role: "clinic" };
      setSession(next);
      return next;
    },
    []
  );

  const logout = useCallback(() => {
    setSession(null);
  }, []);

  const switchDemoRole = useCallback(
    (role: Role): Session => {
      const next = loginDemoAccount(role);
      return next;
    },
    [loginDemoAccount]
  );

  const resetSampleData = useCallback(() => {
    dispatch({ type: "RESET_WORKSPACE" });
    setPrefsState({ textSize: "normal", lowBandwidth: false });
    setSession((prev) => (prev ? { userId: DEMO_ACCOUNTS[prev.role].userId, role: prev.role } : null));
  }, []);

  const addFamilyMember = useCallback((patientId: string, member: Omit<FamilyMember, "id">) => {
    dispatch({
      type: "ADD_FAMILY_MEMBER",
      patientId,
      member: { ...member, id: generateId("fam") },
    });
  }, []);

  const removeFamilyMember = useCallback((patientId: string, memberId: string) => {
    dispatch({ type: "REMOVE_FAMILY_MEMBER", patientId, memberId });
  }, []);

  const bookAppointment = useCallback(
    (input: {
      patientId: string;
      familyMemberId?: string;
      doctorId: string;
      mode: "video" | "audio";
      slotStart: string;
      symptoms: string;
    }): Appointment => {
      const patient = state.patients.find((p) => p.id === input.patientId);
      const appointment: Appointment = {
        id: generateId("appt"),
        patientId: input.patientId,
        familyMemberId: input.familyMemberId,
        doctorId: input.doctorId,
        mode: input.mode,
        slotStart: input.slotStart,
        symptoms: input.symptoms.trim(),
        status: "requested",
        createdAt: new Date().toISOString(),
      };
      const notification: Notification = {
        id: generateId("notif"),
        userId: input.doctorId,
        titleKey: "notif.apptRequestedTitle",
        bodyKey: "notif.apptRequestedBody",
        params: { patient: patient?.name ?? "Patient", mode: input.mode },
        read: false,
        createdAt: new Date().toISOString(),
        link: "/doctor/appointments",
      };
      dispatch({ type: "BOOK_APPOINTMENT", appointment, notification });
      return appointment;
    },
    [state.patients]
  );

  const updateAppointmentStatus = useCallback(
    (appointmentId: string, status: AppointmentStatus) => {
      const appt = state.appointments.find((a) => a.id === appointmentId);
      if (!appt) return;
      const doctor = state.doctors.find((d) => d.id === appt.doctorId);
      const patient = state.patients.find((p) => p.id === appt.patientId);

      let notification: Notification | undefined;
      if (status === "confirmed") {
        notification = {
          id: generateId("notif"),
          userId: appt.patientId,
          titleKey: "notif.apptConfirmedTitle",
          bodyKey: "notif.apptConfirmedBody",
          params: { doctor: doctor?.name ?? "Doctor" },
          read: false,
          createdAt: new Date().toISOString(),
          link: "/patient/appointments",
        };
      } else if (status === "in_progress") {
        notification = {
          id: generateId("notif"),
          userId: appt.patientId,
          titleKey: "notif.apptStartedTitle",
          bodyKey: "notif.apptStartedBody",
          params: { doctor: doctor?.name ?? "Doctor" },
          read: false,
          createdAt: new Date().toISOString(),
          link: `/patient/call/${appt.id}`,
        };
      } else if (status === "cancelled") {
        const notifyPatient = session?.role === "doctor";
        notification = {
          id: generateId("notif"),
          userId: notifyPatient ? appt.patientId : appt.doctorId,
          titleKey: "notif.apptCancelledTitle",
          bodyKey: "notif.apptCancelledBody",
          params: { name: notifyPatient ? doctor?.name ?? "Doctor" : patient?.name ?? "Patient" },
          read: false,
          createdAt: new Date().toISOString(),
          link: notifyPatient ? "/patient/appointments" : "/doctor/appointments",
        };
      }

      dispatch({ type: "UPDATE_APPOINTMENT_STATUS", appointmentId, status, notification });
    },
    [state.appointments, state.doctors, state.patients, session?.role]
  );

  const rescheduleAppointment = useCallback(
    (appointmentId: string, slotStart: string) => {
      const appt = state.appointments.find((a) => a.id === appointmentId);
      if (!appt) return;
      const doctor = state.doctors.find((d) => d.id === appt.doctorId);
      const notification: Notification = {
        id: generateId("notif"),
        userId: session?.role === "doctor" ? appt.patientId : appt.doctorId,
        titleKey: "notif.apptConfirmedTitle",
        bodyKey: "notif.apptConfirmedBody",
        params: { doctor: doctor?.name ?? "Doctor" },
        read: false,
        createdAt: new Date().toISOString(),
        link: session?.role === "doctor" ? "/patient/appointments" : "/doctor/appointments",
      };
      dispatch({ type: "RESCHEDULE_APPOINTMENT", appointmentId, slotStart, notification });
    },
    [state.appointments, state.doctors, session?.role]
  );

  const completeConsultation = useCallback(
    (input: {
      appointmentId: string;
      notes: string;
      diagnosis: string;
      clinicalNotes: string;
      followUpPlan?: string;
      conditionTags?: string[];
      includeNotesInPatientCopy: boolean;
      items: PrescriptionItem[];
      advice: string;
      testIds: string[];
      clinicId: string;
      followUpDate?: string;
    }): Prescription | undefined => {
      const appt = state.appointments.find((a) => a.id === input.appointmentId);
      if (!appt) return undefined;
      const doctor = state.doctors.find((d) => d.id === appt.doctorId);
      const patient = state.patients.find((p) => p.id === appt.patientId);
      const member = appt.familyMemberId
        ? patient?.familyMembers.find((m) => m.id === appt.familyMemberId)
        : undefined;
      const clinic = state.clinics.find((c) => c.id === input.clinicId);
      const nowIso = new Date().toISOString();
      const rxNumber = `RX-2026-${String(101 + state.prescriptions.length).padStart(5, "0")}`;

      const patientNameSnapshot = member
        ? `${member.name} (c/o ${patient?.name ?? "Patient"})`
        : patient?.name ?? "Patient";
      const patientAgeSnapshot = member ? member.age : patient?.age ?? 30;
      const patientGenderSnapshot = member ? "other" : patient?.gender ?? "other";
      const patientPhoneSnapshot = patient?.phone ?? "";

      const prescription: Prescription = {
        id: generateId("rx"),
        rxNumber,
        appointmentId: appt.id,
        doctorId: appt.doctorId,
        doctorRegNo: doctor?.regNo ?? "BMDC-DEMO",
        patientId: appt.patientId,
        familyMemberId: appt.familyMemberId,
        patientNameSnapshot,
        patientAgeSnapshot,
        patientGenderSnapshot,
        patientPhoneSnapshot,
        symptomsSnapshot: appt.symptoms,
        diagnosis: input.diagnosis.trim(),
        clinicalNotes: input.clinicalNotes.trim().slice(0, 2000),
        followUpPlan: input.followUpPlan?.trim() || undefined,
        conditionTags: input.conditionTags ?? [],
        includeNotesInPatientCopy: Boolean(input.includeNotesInPatientCopy),
        followUpDate: input.followUpDate?.trim() || undefined,
        items: input.items.filter((i) => i.medicine.trim() !== ""),
        advice: input.advice.trim(),
        testsOrdered: input.testIds,
        createdAt: nowIso,
      };

      const testOrders: TestOrder[] = input.testIds.map((testId) => ({
        id: generateId("to"),
        patientId: appt.patientId,
        orderedBy: "doctor",
        doctorId: appt.doctorId,
        clinicId: input.clinicId,
        testId,
        collection: "hub",
        scheduledDate: new Date().toISOString().slice(0, 10),
        status: "ordered",
        createdAt: nowIso,
      }));

      const notifications: Notification[] = [
        {
          id: generateId("notif"),
          userId: appt.patientId,
          titleKey: "notif.apptCompletedTitle",
          bodyKey: "notif.apptCompletedBody",
          params: { doctor: doctor?.name ?? "Doctor" },
          read: false,
          createdAt: nowIso,
          link: `/patient/records/prescriptions/${prescription.id}`,
        },
        {
          id: generateId("notif"),
          userId: appt.patientId,
          titleKey: "notif.rateConsultTitle",
          bodyKey: "notif.rateConsultBody",
          params: { doctor: doctor?.name ?? "Doctor" },
          read: false,
          createdAt: nowIso,
          link: "/patient/appointments",
        },
      ];

      if (testOrders.length > 0) {
        const firstTest = state.testCatalog.find((tc) => tc.id === testOrders[0].testId);
        notifications.push({
          id: generateId("notif"),
          userId: input.clinicId,
          titleKey: "notif.testOrderedTitle",
          bodyKey: "notif.testOrderedBody",
          params: {
            test: `${firstTest?.name ?? "Lab Test"}${testOrders.length > 1 ? ` (+${testOrders.length - 1})` : ""}`,
            clinic: clinic?.name ?? "Lab",
          },
          read: false,
          createdAt: nowIso,
          link: "/clinic/tests",
        });
      }

      dispatch({
        type: "COMPLETE_CONSULTATION",
        appointmentId: appt.id,
        notes: (input.notes || input.clinicalNotes || input.diagnosis).trim(),
        prescription,
        testOrders,
        notifications,
      });
      return prescription;
    },
    [state.appointments, state.doctors, state.patients, state.clinics, state.testCatalog, state.prescriptions.length]
  );

  const updatePrescriptionNotes = useCallback(
    (input: {
      prescriptionId: string;
      doctorId: string;
      diagnosis: string;
      clinicalNotes: string;
      followUpPlan?: string;
      conditionTags: string[];
      includeNotesInPatientCopy: boolean;
    }): boolean => {
      const target = state.prescriptions.find((r) => r.id === input.prescriptionId);
      if (!target || target.doctorId !== input.doctorId) return false;
      dispatch({
        type: "UPDATE_PRESCRIPTION_NOTES",
        prescriptionId: input.prescriptionId,
        diagnosis: input.diagnosis.trim(),
        clinicalNotes: input.clinicalNotes.trim().slice(0, 2000),
        followUpPlan: input.followUpPlan?.trim() || undefined,
        conditionTags: input.conditionTags,
        includeNotesInPatientCopy: Boolean(input.includeNotesInPatientCopy),
        notesEditedAt: new Date().toISOString(),
      });
      return true;
    },
    [state.prescriptions]
  );

  const rateAppointment = useCallback(
    (input: {
      appointmentId: string;
      stars: number;
      tags?: string[];
      comment?: string;
    }): Rating | undefined => {
      const appt = state.appointments.find((a) => a.id === input.appointmentId);
      if (!appt || appt.status !== "completed") return undefined;
      const clampedStars = Math.min(5, Math.max(0.5, Math.round(input.stars * 2) / 2));
      const existing = state.ratings.find((r) => r.appointmentId === appt.id);
      const patient = state.patients.find((p) => p.id === appt.patientId);
      const nowIso = new Date().toISOString();

      const rating: Rating = existing
        ? {
            ...existing,
            stars: clampedStars,
            tags: input.tags ?? [],
            comment: input.comment?.trim().slice(0, 300) || undefined,
            updatedAt: nowIso,
          }
        : {
            id: generateId("rat"),
            appointmentId: appt.id,
            patientId: appt.patientId,
            doctorId: appt.doctorId,
            stars: clampedStars,
            tags: input.tags ?? [],
            comment: input.comment?.trim().slice(0, 300) || undefined,
            createdAt: nowIso,
          };

      const displayPatient = patient?.name ?? "Patient";
      const notification: Notification | undefined = existing
        ? undefined
        : {
            id: generateId("notif"),
            userId: appt.doctorId,
            titleKey: "notif.newRatingTitle",
            bodyKey: "notif.newRatingBody",
            params: { patient: displayPatient, stars: clampedStars },
            read: false,
            createdAt: nowIso,
            link: "/doctor/reviews",
          };

      dispatch({ type: "RATE_APPOINTMENT", rating, notification });
      return rating;
    },
    [state.appointments, state.ratings, state.patients]
  );

  const getDoctorStats = useCallback(
    (doctorId: string): { ratingAvg: number; ratingCount: number; patientsTreated: number } => {
      const doc = state.doctors.find((d) => d.id === doctorId);
      if (!doc) return { ratingAvg: 0, ratingCount: 0, patientsTreated: 0 };
      const docRatings = state.ratings.filter((r) => r.doctorId === doctorId);
      const ratingCount = doc.seedRatingCount + docRatings.length;
      const ratingSum = doc.seedRatingSum + docRatings.reduce((sum, r) => sum + r.stars, 0);
      const ratingAvg = ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0;
      const completedConsults = state.appointments.filter(
        (a) => a.doctorId === doctorId && a.status === "completed"
      ).length;
      const patientsTreated = doc.seedPatientsTreated + completedConsults;
      return { ratingAvg, ratingCount, patientsTreated };
    },
    [state.doctors, state.ratings, state.appointments]
  );

  const updateDoctorAvailability = useCallback(
    (input: {
      doctorId: string;
      fee: number;
      online: boolean;
      audioOnly: boolean;
      languages: Lang[];
      availability: WeeklySlot[];
    }) => {
      dispatch({ type: "UPDATE_DOCTOR_AVAILABILITY", ...input });
    },
    []
  );

  const orderTest = useCallback(
    (input: {
      patientId: string;
      orderedBy: "patient" | "doctor";
      doctorId?: string;
      clinicId: string;
      testId: string;
      collection: "home" | "hub" | "lab";
      scheduledDate?: string;
    }) => {
      const test = state.testCatalog.find((t) => t.id === input.testId);
      const clinic = state.clinics.find((c) => c.id === input.clinicId);
      const nowIso = new Date().toISOString();
      const testOrder: TestOrder = {
        id: generateId("to"),
        patientId: input.patientId,
        orderedBy: input.orderedBy,
        doctorId: input.doctorId,
        clinicId: input.clinicId,
        testId: input.testId,
        collection: input.collection,
        scheduledDate: input.scheduledDate ?? nowIso.slice(0, 10),
        status: "ordered",
        createdAt: nowIso,
      };
      const notification: Notification = {
        id: generateId("notif"),
        userId: input.clinicId,
        titleKey: "notif.testOrderedTitle",
        bodyKey: "notif.testOrderedBody",
        params: { test: test?.name ?? "Test", clinic: clinic?.name ?? "Lab" },
        read: false,
        createdAt: nowIso,
        link: "/clinic/tests",
      };
      dispatch({ type: "ORDER_TEST", testOrder, notification });
    },
    [state.testCatalog, state.clinics]
  );

  const advanceTestStatus = useCallback(
    (testOrderId: string, status: TestOrderStatus, reportUrl?: string, reportSummary?: string) => {
      const order = state.testOrders.find((t) => t.id === testOrderId);
      if (!order) return;
      const test = state.testCatalog.find((tc) => tc.id === order.testId);
      const nowIso = new Date().toISOString();
      const notifications: Notification[] = [
        {
          id: generateId("notif"),
          userId: order.patientId,
          titleKey: "notif.testUpdatedTitle",
          bodyKey: "notif.testUpdatedBody",
          params: { test: test?.name ?? "Test", status },
          read: false,
          createdAt: nowIso,
          link: status === "report_ready" ? "/patient/records" : "/patient/tests",
        },
      ];
      if (order.doctorId && status === "report_ready") {
        notifications.push({
          id: generateId("notif"),
          userId: order.doctorId,
          titleKey: "notif.testUpdatedTitle",
          bodyKey: "notif.testUpdatedBody",
          params: { test: test?.name ?? "Test", status },
          read: false,
          createdAt: nowIso,
          link: "/doctor/patients",
        });
      }
      dispatch({
        type: "ADVANCE_TEST_STATUS",
        testOrderId,
        status,
        reportUrl,
        reportSummary,
        notifications,
      });
    },
    [state.testOrders, state.testCatalog]
  );

  const addToCart = useCallback(
    (stockItem: StockItem, qty = 1, replaceClinic = false): "added" | "clinic_conflict" | "out_of_stock" => {
      if (stockItem.qty <= 0) return "out_of_stock";
      if (!replaceClinic && state.cart.length > 0 && state.cart[0].clinicId !== stockItem.clinicId) {
        return "clinic_conflict";
      }
      dispatch({
        type: "ADD_TO_CART",
        item: {
          stockId: stockItem.id,
          clinicId: stockItem.clinicId,
          medicineId: stockItem.medicineId,
          qty,
        },
        replaceClinic,
      });
      return "added";
    },
    [state.cart]
  );

  const updateCartQty = useCallback((stockId: string, qty: number) => {
    dispatch({ type: "UPDATE_CART_QTY", stockId, qty });
  }, []);

  const removeFromCart = useCallback((stockId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", stockId });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const prefillCartFromPrescription = useCallback(
    (prescription: Prescription): { matchedCount: number; clinicName?: string } => {
      const itemTerms = prescription.items.map((i) => i.medicine.toLowerCase());
      const matchedMeds = state.medicines.filter((m) =>
        itemTerms.some(
          (term) =>
            term.includes(m.brand.toLowerCase()) ||
            term.includes(m.generic.toLowerCase()) ||
            m.brand.toLowerCase().includes(term.split(" ")[0])
        )
      );

      if (matchedMeds.length === 0) return { matchedCount: 0 };

      const pharmacyClinics = state.clinics.filter((c) => c.kind === "pharmacy" || c.kind === "both");
      let bestClinic: Clinic | undefined;
      let bestItems: CartItem[] = [];

      for (const clinic of pharmacyClinics) {
        const clinicStock = state.stock.filter((s) => s.clinicId === clinic.id && s.qty > 0);
        const matches: CartItem[] = [];
        for (const med of matchedMeds) {
          const stk = clinicStock.find((s) => s.medicineId === med.id);
          if (stk) {
            matches.push({ stockId: stk.id, clinicId: clinic.id, medicineId: med.id, qty: 1 });
          }
        }
        if (matches.length > bestItems.length) {
          bestItems = matches;
          bestClinic = clinic;
        }
      }

      if (bestItems.length > 0 && bestClinic) {
        dispatch({ type: "SET_CART_ITEMS", items: bestItems });
        return { matchedCount: bestItems.length, clinicName: bestClinic.name };
      }

      return { matchedCount: 0 };
    },
    [state.medicines, state.clinics, state.stock]
  );

  const placeMedicineOrder = useCallback(
    (input: {
      patientId: string;
      fulfilment: "pickup" | "delivery";
      address?: string;
      payment: "cod" | "bkash_mock";
      trxId?: string;
    }): boolean => {
      if (state.cart.length === 0) return false;
      const clinicId = state.cart[0].clinicId;

      for (const cartItem of state.cart) {
        const stockRow = state.stock.find((s) => s.id === cartItem.stockId);
        if (!stockRow || stockRow.qty < cartItem.qty) {
          return false;
        }
      }

      const patient = state.patients.find((p) => p.id === input.patientId);
      const nowIso = new Date().toISOString();
      const order: MedicineOrder = {
        id: generateId("mo"),
        patientId: input.patientId,
        clinicId,
        items: state.cart.map((c) => {
          const stockRow = state.stock.find((s) => s.id === c.stockId)!;
          return {
            stockId: c.stockId,
            medicineId: c.medicineId,
            qty: c.qty,
            unitPrice: stockRow.price,
          };
        }),
        fulfilment: input.fulfilment,
        address: input.address?.trim(),
        payment: input.payment,
        trxId: input.trxId,
        status: "placed",
        createdAt: nowIso,
      };

      const notification: Notification = {
        id: generateId("notif"),
        userId: clinicId,
        titleKey: "notif.medOrderPlacedTitle",
        bodyKey: "notif.medOrderPlacedBody",
        params: { patient: patient?.name ?? "Patient", count: order.items.length },
        read: false,
        createdAt: nowIso,
        link: "/clinic/orders",
      };

      dispatch({ type: "PLACE_MEDICINE_ORDER", order, notification });
      return true;
    },
    [state.cart, state.stock, state.patients]
  );

  const advanceMedicineOrderStatus = useCallback(
    (orderId: string, status: MedicineOrderStatus) => {
      const order = state.medicineOrders.find((o) => o.id === orderId);
      if (!order) return;
      const clinic = state.clinics.find((c) => c.id === order.clinicId);
      const nowIso = new Date().toISOString();
      const notification: Notification = {
        id: generateId("notif"),
        userId: order.patientId,
        titleKey: "notif.medOrderUpdatedTitle",
        bodyKey: "notif.medOrderUpdatedBody",
        params: { clinic: clinic?.name ?? "Pharmacy", status },
        read: false,
        createdAt: nowIso,
        link: "/patient/orders",
      };
      dispatch({ type: "UPDATE_MEDICINE_ORDER_STATUS", orderId, status, notification });
    },
    [state.medicineOrders, state.clinics]
  );

  const updateStockItem = useCallback((stockId: string, qty: number, price: number) => {
    dispatch({ type: "UPDATE_STOCK_ITEM", stockId, qty, price });
  }, []);

  const addStockItem = useCallback(
    (input: { clinicId: string; medicineId: string; qty: number; price: number; expiryDate: string; coldChain: boolean }) => {
      dispatch({
        type: "ADD_STOCK_ITEM",
        stockItem: {
          id: generateId("stk"),
          clinicId: input.clinicId,
          medicineId: input.medicineId,
          qty: Math.max(0, input.qty),
          price: Math.max(1, input.price),
          expiryDate: input.expiryDate,
          coldChain: input.coldChain,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    []
  );

  const removeStockItem = useCallback((stockId: string) => {
    dispatch({ type: "REMOVE_STOCK_ITEM", stockId });
  }, []);

  const importStockItems = useCallback(
    (clinicId: string, rows: { medicineId: string; qty: number; price: number; expiryDate: string; coldChain: boolean }[]) => {
      const nowIso = new Date().toISOString();
      const items: StockItem[] = rows.map((r) => ({
        id: generateId("stk"),
        clinicId,
        medicineId: r.medicineId,
        qty: Math.max(0, r.qty),
        price: Math.max(1, r.price),
        expiryDate: r.expiryDate,
        coldChain: r.coldChain,
        updatedAt: nowIso,
      }));
      dispatch({ type: "IMPORT_STOCK_ITEMS", items });
    },
    []
  );

  const updateClinicProfile = useCallback(
    (input: { clinicId: string; emergencyReady: boolean; coldChain: boolean; hours: string; hoursBn: string }) => {
      dispatch({ type: "UPDATE_CLINIC_PROFILE", ...input });
    },
    []
  );

  const upgradeClinicPlan = useCallback((clinicId: string, plan: ClinicPlan) => {
    dispatch({ type: "UPGRADE_CLINIC_PLAN", clinicId, plan });
  }, []);

  const createEmergencyRequest = useCallback(
    (input: {
      patientId: string;
      type: "blood" | "medicine";
      bloodGroup?: string;
      bags?: number;
      medicineText?: string;
      place: string;
      urgency: "critical" | "high" | "normal";
    }) => {
      const nowIso = new Date().toISOString();
      const request: EmergencyRequest = {
        id: generateId("emg"),
        patientId: input.patientId,
        type: input.type,
        bloodGroup: input.bloodGroup,
        bags: input.bags,
        medicineText: input.medicineText?.trim(),
        place: input.place.trim(),
        urgency: input.urgency,
        status: "queued",
        createdAt: nowIso,
      };
      const emergencyClinics = state.clinics.filter((c) => c.emergencyReady);
      const notifications: Notification[] = emergencyClinics.map((clinic) => ({
        id: generateId("notif"),
        userId: clinic.id,
        titleKey: "notif.emergencyPostedTitle",
        bodyKey: "notif.emergencyPostedBody",
        params: { type: input.type, place: input.place.trim() },
        read: false,
        createdAt: nowIso,
        link: "/clinic/emergency",
      }));
      dispatch({ type: "CREATE_EMERGENCY", request, notifications });
    },
    [state.clinics]
  );

  const respondEmergencyRequest = useCallback(
    (emergencyId: string, clinicId: string, matchedWith: string) => {
      const req = state.emergencies.find((e) => e.id === emergencyId);
      const clinic = state.clinics.find((c) => c.id === clinicId);
      if (!req) return;
      const nowIso = new Date().toISOString();
      const notification: Notification = {
        id: generateId("notif"),
        userId: req.patientId,
        titleKey: "notif.emergencyUpdatedTitle",
        bodyKey: "notif.emergencyUpdatedBody",
        params: { clinic: clinic?.name ?? "Clinic", status: "matched" },
        read: false,
        createdAt: nowIso,
        link: "/patient/emergency",
      };
      dispatch({
        type: "UPDATE_EMERGENCY",
        emergencyId,
        status: "matched",
        respondingClinicId: clinicId,
        matchedWith,
        notification,
      });
    },
    [state.emergencies, state.clinics]
  );

  const advanceEmergencyStatus = useCallback(
    (emergencyId: string, status: EmergencyStatus) => {
      const req = state.emergencies.find((e) => e.id === emergencyId);
      if (!req) return;
      const clinic = state.clinics.find((c) => c.id === req.respondingClinicId);
      const nowIso = new Date().toISOString();
      const notification: Notification = {
        id: generateId("notif"),
        userId: req.patientId,
        titleKey: "notif.emergencyUpdatedTitle",
        bodyKey: "notif.emergencyUpdatedBody",
        params: { clinic: clinic?.name ?? "Hub", status },
        read: false,
        createdAt: nowIso,
        link: "/patient/emergency",
      };
      dispatch({
        type: "UPDATE_EMERGENCY",
        emergencyId,
        status,
        notification,
      });
    },
    [state.emergencies, state.clinics]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    dispatch({ type: "MARK_NOTIFICATION_READ", notificationId });
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    dispatch({ type: "MARK_ALL_NOTIFICATIONS_READ", userId });
  }, []);

  return (
    <AppStoreContext.Provider
      value={{
        state,
        session,
        prefs,
        toasts,
        showToast,
        dismissToast,
        setPrefs,
        currentPatient,
        currentDoctor,
        currentClinic,
        loginWithRole,
        loginDemoAccount,
        signupPatient,
        signupDoctor,
        signupClinic,
        logout,
        switchDemoRole,
        resetSampleData,
        addFamilyMember,
        removeFamilyMember,
        bookAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        completeConsultation,
        updatePrescriptionNotes,
        rateAppointment,
        getDoctorStats,
        updateDoctorAvailability,
        orderTest,
        advanceTestStatus,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        prefillCartFromPrescription,
        placeMedicineOrder,
        advanceMedicineOrderStatus,
        updateStockItem,
        addStockItem,
        removeStockItem,
        importStockItems,
        updateClinicProfile,
        upgradeClinicPlan,
        createEmergencyRequest,
        respondEmergencyRequest,
        advanceEmergencyStatus,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used inside AppStoreProvider");
  }
  return ctx;
}
