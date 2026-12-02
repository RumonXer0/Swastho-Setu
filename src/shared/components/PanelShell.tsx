import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { Role } from "../types";
import { formatNumber, formatRelativeTime } from "../utils/format";
import { LanguageToggle } from "./LanguageToggle";
import { RoleSwitcher } from "./RoleSwitcher";
import { ThemeToggle } from "./ThemeToggle";

export interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  badgeCount?: number;
}

interface PanelShellProps {
  role: Role;
  userId: string;
  userName: string;
  userSub: string;
  avatarColor: string;
  navItems: NavItem[];
  mobileNavItems?: NavItem[];
  mobileMode: "bottom-tabs" | "drawer";
  children: React.ReactNode;
}

const ACCENT = {
  patient: {
    activeNav: "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800 font-semibold",
    activeMobile: "text-teal-700 dark:text-teal-400 font-semibold",
    badgeBg: "bg-teal-700 text-white dark:bg-teal-600",
    brandDot: "bg-teal-700 dark:bg-teal-500",
    bannerBg: "bg-teal-950 text-teal-50 dark:bg-teal-950 dark:text-teal-200 border-b border-teal-900",
  },
  doctor: {
    activeNav: "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800 font-semibold",
    activeMobile: "text-indigo-700 dark:text-indigo-400 font-semibold",
    badgeBg: "bg-indigo-700 text-white dark:bg-indigo-600",
    brandDot: "bg-indigo-700 dark:bg-indigo-500",
    bannerBg: "bg-indigo-950 text-indigo-50 dark:bg-indigo-950 dark:text-indigo-200 border-b border-indigo-900",
  },
  clinic: {
    activeNav: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 font-semibold",
    activeMobile: "text-amber-700 dark:text-amber-400 font-semibold",
    badgeBg: "bg-amber-600 text-white",
    brandDot: "bg-amber-600 dark:bg-amber-500",
    bannerBg: "bg-amber-950 text-amber-50 dark:bg-amber-950 dark:text-amber-200 border-b border-amber-900",
  },
};

export const PanelShell: React.FC<PanelShellProps> = ({
  role,
  userId,
  userName,
  userSub,
  avatarColor,
  navItems,
  mobileNavItems,
  mobileMode,
  children,
}) => {
  const { state, logout, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const userNotifications = state.notifications.filter((n) => n.userId === userId);
  const unreadCount = userNotifications.filter((n) => !n.read).length;
  const accent = ACCENT[role];
  const bottomItems = mobileNavItems ?? navItems.slice(0, 5);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate("/login");
  };

  const roleLabel =
    role === "patient" ? t("app.rolePatient") : role === "doctor" ? t("app.roleDoctor") : t("app.roleClinic");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Demo mode banner */}
      <div className={`no-print ${accent.bannerBg} text-[11px] py-1 px-4 text-center font-medium`}>
        {t("app.demoBanner")} · {roleLabel}
      </div>

      {/* Top Header */}
      <header className="no-print sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {mobileMode === "drawer" && (
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {drawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
          <Link to={`/${role}`} className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <span className={`w-2.5 h-2.5 rounded-sm ${accent.brandDot}`} aria-hidden="true" />
            <span className="font-bold text-slate-900 dark:text-slate-100 tracking-tight text-base">{t("app.name")}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <LanguageToggle />

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label={t("nav.notifications")}
              className="relative min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-300"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span
                  className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${accent.badgeBg}`}
                >
                  {formatNumber(unreadCount, lang)}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t("nav.notifications")}</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead(userId)}
                      className="text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
                    >
                      {t("nav.markAllRead")}
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {userNotifications.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">{t("nav.noNotifications")}</p>
                  ) : (
                    userNotifications.slice(0, 12).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.link) navigate(n.link);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer ${
                          n.read ? "bg-white dark:bg-slate-900" : "bg-slate-50/90 dark:bg-slate-800/40"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-xs ${n.read ? "font-medium text-slate-800 dark:text-slate-200" : "font-semibold text-slate-950 dark:text-white"}`}>
                            {t(n.titleKey, n.params)}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                            {formatRelativeTime(n.createdAt, lang)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{t(n.bodyKey, n.params)}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-label="Account menu"
              className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 min-h-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-300"
            >
              <span
                className="w-6 h-6 rounded-md text-white text-xs font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: avatarColor }}
              >
                {userName.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-slate-800 dark:text-slate-200 max-w-[120px] truncate">
                {userName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 py-1.5">
                <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{userName}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{userSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate(`/${role}/settings`);
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{t("nav.settings")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t("nav.logout")}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer for Doctor & Clinic */}
      {mobileMode === "drawer" && drawerOpen && (
        <div
          className="no-print fixed inset-0 z-40 lg:hidden bg-slate-950/50"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="w-64 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{t("app.name")}</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t("app.close")}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm border transition-colors ${
                    isActive
                      ? accent.activeNav
                      : "border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`
                }
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold tabular-nums ${accent.badgeBg}`}>
                    {formatNumber(item.badgeCount, lang)}
                  </span>
                )}
              </NavLink>
            ))}
          </aside>
        </div>
      )}

      {/* Body with Desktop Sidebar */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside className="no-print hidden lg:flex flex-col w-60 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm border transition-colors ${
                  isActive
                    ? accent.activeNav
                    : "border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold tabular-nums ${accent.badgeBg}`}>
                  {formatNumber(item.badgeCount, lang)}
                </span>
              )}
            </NavLink>
          ))}
          <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1 px-2">
            <Link to="/" className="block text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 py-1">
              {t("nav.home")}
            </Link>
            <Link to="/impact" className="block text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 py-1">
              {t("nav.impact")}
            </Link>
            <Link to="/business-model" className="block text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 py-1">
              {t("nav.businessModel")}
            </Link>
          </div>
        </aside>

        <main className={`flex-1 min-w-0 p-4 sm:p-6 ${mobileMode === "bottom-tabs" ? "pb-24 lg:pb-8" : "pb-16 lg:pb-8"}`}>
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar for Patient */}
      {mobileMode === "bottom-tabs" && (
        <nav
          aria-label="Mobile navigation"
          className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 h-16"
        >
          {bottomItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] transition-colors ${
                  isActive ? accent.activeMobile : "text-slate-600 dark:text-slate-400"
                }`
              }
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span className={`absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums ${accent.badgeBg}`}>
                  {formatNumber(item.badgeCount, lang)}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      )}

      <RoleSwitcher />
    </div>
  );
};
