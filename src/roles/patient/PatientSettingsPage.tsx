import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, RotateCcw } from "lucide-react";
import { AppearanceSelector } from "../../shared/components/AppearanceSelector";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { LanguageToggle } from "../../shared/components/LanguageToggle";
import { TextSizeSelector } from "../../shared/components/TextSizeSelector";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const PatientSettingsPage: React.FC = () => {
  const { prefs, setPrefs, resetSampleData, logout, showToast } = useAppStore();
  const { t } = useT();
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("patient.settingsTitle")}</h1>

      <Card className="space-y-4">
        <AppearanceSelector />

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{t("patient.langFilter")}</span>
          <LanguageToggle />
        </div>

        <TextSizeSelector variant="teal" />

        <label className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{t("patient.lowBandwidthSetting")}</span>
          <input
            type="checkbox"
            checked={prefs.lowBandwidth}
            onChange={(e) => {
              setPrefs({ lowBandwidth: e.target.checked });
              showToast(t("patient.prefsSaved"), "success");
            }}
            className="w-4 h-4 accent-teal-700"
          />
        </label>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("app.resetTitle")}</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">{t("app.resetDesc")}</p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            variant="secondary"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={() => {
              resetSampleData();
              showToast(t("app.resetDone"), "success");
            }}
          >
            {t("app.resetButton")}
          </Button>
          <Button
            variant="danger"
            icon={<LogOut className="w-4 h-4" />}
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            {t("nav.logout")}
          </Button>
        </div>
      </Card>
    </div>
  );
};
