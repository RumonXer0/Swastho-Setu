import React from "react";
import { Type } from "lucide-react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";

interface TextSizeSelectorProps {
  variant?: "teal" | "indigo" | "amber";
}

const ACTIVE_CLASSES: Record<"teal" | "indigo" | "amber", string> = {
  teal: "bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600",
  indigo: "bg-indigo-700 text-white border-indigo-700 dark:bg-indigo-600 dark:border-indigo-600",
  amber: "bg-amber-600 text-white border-amber-600 dark:bg-amber-600 dark:border-amber-600",
};

export const TextSizeSelector: React.FC<TextSizeSelectorProps> = ({ variant = "teal" }) => {
  const { prefs, setPrefs, showToast } = useAppStore();
  const { t } = useT();

  const options: { value: "normal" | "large"; label: string; iconSize: string }[] = [
    { value: "normal", label: t("patient.textNormal"), iconSize: "w-3.5 h-3.5" },
    { value: "large", label: t("patient.textLarge"), iconSize: "w-4 h-4" },
  ];

  return (
    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
        {t("patient.textSizeLabel")}
      </span>
      <div
        className="flex flex-wrap items-center gap-2"
        role="radiogroup"
        aria-label={t("patient.textSizeLabel")}
      >
        {options.map((opt) => {
          const active = prefs.textSize === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setPrefs({ textSize: opt.value });
                showToast(t("patient.prefsSaved"), "success");
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? ACTIVE_CLASSES[variant]
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Type className={opt.iconSize} aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
