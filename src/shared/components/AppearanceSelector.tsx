import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useT } from "../i18n/useT";
import { useTheme } from "../theme/ThemeProvider";
import { ThemePref } from "../types";

export const AppearanceSelector: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { t } = useT();

  const options: { value: ThemePref; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: t("theme.light"), icon: <Sun className="w-4 h-4" /> },
    { value: "dark", label: t("theme.dark"), icon: <Moon className="w-4 h-4" /> },
    { value: "system", label: t("theme.system"), icon: <Monitor className="w-4 h-4" /> },
  ];

  return (
    <div>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
        {t("theme.appearance")}
      </p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("theme.appearance")}>
        {options.map((opt) => {
          const active = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(opt.value)}
              className={`min-h-[42px] px-3 py-2 rounded-lg border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                active
                  ? "bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
