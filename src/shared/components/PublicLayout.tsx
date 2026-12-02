import React from "react";
import { Link } from "react-router-dom";
import { HeartPulse } from "lucide-react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { LanguageToggle } from "./LanguageToggle";
import { RoleSwitcher } from "./RoleSwitcher";
import { ThemeToggle } from "./ThemeToggle";

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  const { session } = useAppStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Clean 3-zone Top Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
            <span>{t("app.name")}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link to="/" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t("nav.home")}
            </Link>
            <Link to="/impact" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t("nav.impact")}
            </Link>
            <Link to="/business-model" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t("nav.businessModel")}
            </Link>
            <Link to="/signup" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t("nav.signup")}
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <LanguageToggle />
            <Link
              to={session ? `/${session.role}` : "/login"}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 dark:bg-teal-600 rounded-lg hover:bg-teal-800 dark:hover:bg-teal-500 transition-colors whitespace-nowrap shrink-0 min-h-[38px] inline-flex items-center"
            >
              {session ? t("nav.dashboard") : t("nav.login")}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="no-print bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("app.name")}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{t("landing.footerNote")}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("landing.footerSdg")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Link to="/" className="hover:text-slate-900 dark:hover:text-white">{t("nav.home")}</Link>
            <Link to="/impact" className="hover:text-slate-900 dark:hover:text-white">{t("nav.impact")}</Link>
            <Link to="/business-model" className="hover:text-slate-900 dark:hover:text-white">{t("nav.businessModel")}</Link>
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">{t("nav.login")}</Link>
          </div>
        </div>
      </footer>

      <RoleSwitcher />
    </div>
  );
};
