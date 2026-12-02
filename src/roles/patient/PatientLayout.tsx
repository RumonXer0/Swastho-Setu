import React from "react";
import {
  Calendar,
  FileText,
  FlaskConical,
  Home,
  Package,
  Pill,
  Settings,
  ShoppingCart,
  Siren,
  Stethoscope,
} from "lucide-react";
import { NavItem, PanelShell } from "../../shared/components/PanelShell";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const PatientLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentPatient, state } = useAppStore();
  const { lang, t } = useT();

  if (!currentPatient) return null;

  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

  const navItems: NavItem[] = [
    { to: "/patient", label: t("nav.home"), icon: <Home className="w-4 h-4" />, end: true },
    { to: "/patient/doctors", label: t("nav.doctors"), icon: <Stethoscope className="w-4 h-4" /> },
    { to: "/patient/appointments", label: t("nav.appointments"), icon: <Calendar className="w-4 h-4" /> },
    { to: "/patient/medicines", label: t("nav.medicines"), icon: <Pill className="w-4 h-4" /> },
    { to: "/patient/cart", label: t("nav.cart"), icon: <ShoppingCart className="w-4 h-4" />, badgeCount: cartCount },
    { to: "/patient/orders", label: t("nav.orders"), icon: <Package className="w-4 h-4" /> },
    { to: "/patient/tests", label: t("nav.tests"), icon: <FlaskConical className="w-4 h-4" /> },
    { to: "/patient/records", label: t("nav.records"), icon: <FileText className="w-4 h-4" /> },
    { to: "/patient/emergency", label: t("nav.emergency"), icon: <Siren className="w-4 h-4 text-red-600" /> },
    { to: "/patient/settings", label: t("nav.settings"), icon: <Settings className="w-4 h-4" /> },
  ];

  const mobileNavItems: NavItem[] = [
    { to: "/patient", label: t("nav.home"), icon: <Home className="w-5 h-5" />, end: true },
    { to: "/patient/doctors", label: t("nav.doctors"), icon: <Stethoscope className="w-5 h-5" /> },
    { to: "/patient/medicines", label: t("nav.medicines"), icon: <Pill className="w-5 h-5" /> },
    { to: "/patient/records", label: t("nav.records"), icon: <FileText className="w-5 h-5" /> },
    { to: "/patient/emergency", label: t("nav.emergency"), icon: <Siren className="w-5 h-5 text-red-600" /> },
  ];

  return (
    <PanelShell
      role="patient"
      userId={currentPatient.id}
      userName={lang === "bn" ? currentPatient.nameBn : currentPatient.name}
      userSub={`${lang === "bn" ? currentPatient.cityBn : currentPatient.city} · ${currentPatient.bloodGroup}`}
      avatarColor={currentPatient.avatarColor}
      navItems={navItems}
      mobileNavItems={mobileNavItems}
      mobileMode="bottom-tabs"
    >
      {children}
    </PanelShell>
  );
};
