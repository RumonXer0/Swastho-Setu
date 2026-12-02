import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, RotateCcw } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { LanguageToggle } from "../../shared/components/LanguageToggle";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const PatientSettingsPage: React.FC = () => {
  const { prefs, setPrefs, resetSampleData, logout, showToast } = useAppStore();
  const { t } = useT();
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t("patient.settingsTitle")}</h1>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-slate-900">{t("patient.langFilter")}</span>
          <LanguageToggle />
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-900">{t("patient.textSizeLabel")}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPrefs({ textSize: "normal" });
                showToast(t("patient.prefsSaved"), "success");
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                prefs.textSize === "normal" ? "bg-teal-700 text-white border-teal-700" : "bg-white border-slate-300"
              }`}
            >
              {t("patient.textNormal")}
            </button>
            <button
              type="button"
              onClick={() => {
                setPrefs({ textSize: "large" });
                showToast(t("patient.prefsSaved"), "success");
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                prefs.textSize === "large" ? "bg-teal-700 text-white border-teal-700" : "bg-white border-slate-300"
              }`}
            >
              {t("patient.textLarge")}
            </button>
          </div>
        </div>

        <label className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4 cursor-pointer">
          <span className="text-sm font-medium text-slate-900">{t("patient.lowBandwidthSetting")}</span>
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
        <h2 className="text-base font-semibold text-slate-900">{t("app.resetTitle")}</h2>
        <p className="text-xs text-slate-600">{t("app.resetDesc")}</p>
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
