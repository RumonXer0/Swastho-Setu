import React from "react";
import {
  Building2,
  FlaskConical,
  LayoutDashboard,
  Package,
  Pill,
  Settings,
  Siren,
} from "lucide-react";
import { NavItem, PanelShell } from "../../shared/components/PanelShell";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const ClinicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentClinic, state } = useAppStore();
  const { lang, t } = useT();

  if (!currentClinic) return null;

  const isPharmacy = currentClinic.kind === "pharmacy" || currentClinic.kind === "both";
  const isLab = currentClinic.kind === "lab" || currentClinic.kind === "both";

  const pendingOrders = state.medicineOrders.filter(
    (o) => o.clinicId === currentClinic.id && o.status !== "delivered" && o.status !== "cancelled"
  ).length;
  const openTests = state.testOrders.filter(
    (to) => to.clinicId === currentClinic.id && to.status !== "report_ready"
  ).length;
  const openEmergencies = state.emergencies.filter((e) => e.status === "queued").length;

  const navItems: NavItem[] = [
    { to: "/clinic", label: t("nav.dashboard"), icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    ...(isPharmacy
      ? [
          { to: "/clinic/inventory", label: t("nav.inventory"), icon: <Pill className="w-4 h-4" /> },
          {
            to: "/clinic/orders",
            label: t("nav.orders"),
            icon: <Package className="w-4 h-4" />,
            badgeCount: pendingOrders,
          },
        ]
      : []),
    ...(isLab
      ? [
          {
            to: "/clinic/tests",
            label: t("nav.tests"),
            icon: <FlaskConical className="w-4 h-4" />,
            badgeCount: openTests,
          },
        ]
      : []),
    {
      to: "/clinic/emergency",
      label: t("nav.emergencyBoard"),
      icon: <Siren className="w-4 h-4 text-red-600" />,
      badgeCount: openEmergencies,
    },
    { to: "/clinic/profile", label: t("nav.profile"), icon: <Building2 className="w-4 h-4" /> },
    { to: "/clinic/settings", label: t("nav.settings"), icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <PanelShell
      role="clinic"
      userId={currentClinic.id}
      userName={lang === "bn" ? currentClinic.nameBn : currentClinic.name}
      userSub={`${lang === "bn" ? currentClinic.cityBn : currentClinic.city} · ${currentClinic.plan.toUpperCase()}`}
      avatarColor={currentClinic.avatarColor}
      navItems={navItems}
      mobileMode="drawer"
    >
      {children}
    </PanelShell>
  );
};
