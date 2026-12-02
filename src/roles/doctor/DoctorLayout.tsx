import React from "react";
import { Calendar, Clock, LayoutDashboard, Settings, Star, UserCheck, Users } from "lucide-react";
import { NavItem, PanelShell } from "../../shared/components/PanelShell";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const DoctorLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentDoctor, state } = useAppStore();
  const { lang, t } = useT();

  if (!currentDoctor) return null;

  const pendingCount = state.appointments.filter(
    (a) => a.doctorId === currentDoctor.id && a.status === "requested"
  ).length;

  const navItems: NavItem[] = [
    { to: "/doctor", label: t("nav.dashboard"), icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    {
      to: "/doctor/appointments",
      label: t("nav.appointments"),
      icon: <Calendar className="w-4 h-4" />,
      badgeCount: pendingCount,
    },
    { to: "/doctor/patients", label: t("nav.patients"), icon: <Users className="w-4 h-4" /> },
    { to: "/doctor/availability", label: t("nav.availability"), icon: <Clock className="w-4 h-4" /> },
    { to: "/doctor/reviews", label: t("nav.reviews"), icon: <Star className="w-4 h-4" /> },
    { to: "/doctor/profile", label: t("nav.profile"), icon: <UserCheck className="w-4 h-4" /> },
    { to: "/doctor/settings", label: t("nav.settings"), icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <PanelShell
      role="doctor"
      userId={currentDoctor.id}
      userName={lang === "bn" ? currentDoctor.nameBn : currentDoctor.name}
      userSub={lang === "bn" ? currentDoctor.specialtyBn : currentDoctor.specialty}
      avatarColor={currentDoctor.avatarColor}
      navItems={navItems}
      mobileMode="drawer"
    >
      {children}
    </PanelShell>
  );
};
