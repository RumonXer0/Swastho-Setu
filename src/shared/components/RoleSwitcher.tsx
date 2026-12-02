import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Repeat, Stethoscope, UserRound, X } from "lucide-react";
import { DEMO_ACCOUNTS } from "../../data/seed";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { Role } from "../types";

export const RoleSwitcher: React.FC = () => {
  const { session, switchDemoRole, showToast } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!session) return null;

  const handleSwitch = (role: Role) => {
    switchDemoRole(role);
    setOpen(false);
    const label = lang === "bn" ? DEMO_ACCOUNTS[role].labelBn : DEMO_ACCOUNTS[role].labelEn;
    showToast(`${t("app.switchingTo")} ${label}`, "info");
    navigate(`/${role}`);
  };

  const roles: { role: Role; label: string; sub: string; icon: React.ReactNode; activeClass: string }[] = [
    {
      role: "patient",
      label: t("app.rolePatient"),
      sub: lang === "bn" ? DEMO_ACCOUNTS.patient.labelBn : DEMO_ACCOUNTS.patient.labelEn,
      icon: <UserRound className="w-4 h-4 text-teal-700 dark:text-teal-400" />,
      activeClass: "border-teal-600 bg-teal-50 dark:bg-teal-950/60",
    },
    {
      role: "doctor",
      label: t("app.roleDoctor"),
      sub: lang === "bn" ? DEMO_ACCOUNTS.doctor.labelBn : DEMO_ACCOUNTS.doctor.labelEn,
      icon: <Stethoscope className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />,
      activeClass: "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60",
    },
    {
      role: "clinic",
      label: t("app.roleClinic"),
      sub: lang === "bn" ? DEMO_ACCOUNTS.clinic.labelBn : DEMO_ACCOUNTS.clinic.labelEn,
      icon: <Building2 className="w-4 h-4 text-amber-700 dark:text-amber-400" />,
      activeClass: "border-amber-600 bg-amber-50 dark:bg-amber-950/60",
    },
  ];

  return (
    <div className="no-print fixed bottom-20 md:bottom-5 left-4 z-40">
      {open && (
        <div className="mb-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t("app.demoRoleSwitcher")}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("app.close")}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-1.5">
            {roles.map((r) => {
              const active = session.role === r.role;
              return (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => handleSwitch(r.role)}
                  className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    active
                      ? r.activeClass
                      : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="shrink-0">{r.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">{r.label}</span>
                    <span className="block text-[11px] text-slate-600 dark:text-slate-400 truncate">{r.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t("app.demoRoleSwitcher")}
        className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg bg-slate-900 dark:bg-slate-800 dark:border dark:border-slate-700 text-white text-xs font-medium shadow-md hover:bg-slate-800 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
      >
        <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t("app.demoRoleSwitcher")}</span>
      </button>
    </div>
  );
};
