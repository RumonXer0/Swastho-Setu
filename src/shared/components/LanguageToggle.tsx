import React from "react";
import { Globe } from "lucide-react";
import { useT } from "../i18n/useT";

export const LanguageToggle: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { lang, toggleLang, t } = useT();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === "en" ? "Switch language to Bangla" : "Switch language to English"}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
      <span>{t("app.switchLang")}</span>
    </button>
  );
};
