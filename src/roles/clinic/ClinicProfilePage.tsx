import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { ClinicPlan } from "../../shared/types";

export const ClinicProfilePage: React.FC = () => {
  const { currentClinic, updateClinicProfile, upgradeClinicPlan, showToast } = useAppStore();
  const { lang, t } = useT();

  const [emergencyReady, setEmergencyReady] = useState(currentClinic?.emergencyReady ?? true);
  const [coldChain, setColdChain] = useState(currentClinic?.coldChain ?? true);
  const [hours, setHours] = useState(currentClinic?.hours ?? "8:00 AM – 11:30 PM");

  if (!currentClinic) return null;

  const plans: { id: ClinicPlan; name: string; price: string }[] = [
    { id: "free", name: t("business.tierFree"), price: t("business.tierPriceFree") },
    { id: "growth", name: t("business.tierGrowth"), price: t("business.tierPriceGrowth") },
    { id: "pro", name: t("business.tierPro"), price: t("business.tierPricePro") },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateClinicProfile({
      clinicId: currentClinic.id,
      emergencyReady,
      coldChain,
      hours,
      hoursBn: hours,
    });
    showToast(t("patient.prefsSaved"), "success");
  };

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {t("clinic.profileTitle")}
      </h1>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {lang === "bn" ? currentClinic.nameBn : currentClinic.name}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {lang === "bn" ? currentClinic.addressBn : currentClinic.address} ·{" "}
              {lang === "bn" ? currentClinic.cityBn : currentClinic.city}
            </p>
          </div>
          <Badge tone="success" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
            {t("app.verified")}
          </Badge>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label htmlFor="clinic-hours" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("clinic.hoursLabel")}
            </label>
            <input
              id="clinic-hours"
              type="text"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full sm:w-80 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm text-slate-800 dark:text-slate-200">{t("clinic.emergencyReadyToggle")}</span>
            <input
              type="checkbox"
              checked={emergencyReady}
              onChange={(e) => setEmergencyReady(e.target.checked)}
              className="w-4 h-4 accent-amber-600"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm text-slate-800 dark:text-slate-200">{t("clinic.coldChainToggle")}</span>
            <input
              type="checkbox"
              checked={coldChain}
              onChange={(e) => setColdChain(e.target.checked)}
              className="w-4 h-4 accent-amber-600"
            />
          </label>

          <Button type="submit" variant="amber">{t("app.save")}</Button>
        </form>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("clinic.currentPlan")}</h2>
          <Badge tone="amber">{currentClinic.plan.toUpperCase()}</Badge>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {plans.map((p) => {
            const active = currentClinic.plan === p.id;
            return (
              <div
                key={p.id}
                className={`p-4 rounded-xl border space-y-2 ${
                  active
                    ? "bg-amber-50 dark:bg-amber-950/60 border-amber-600 dark:border-amber-500"
                    : "bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
                }`}
              >
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{p.name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">{p.price}</p>
                <Button
                  variant={active ? "secondary" : "amber"}
                  size="sm"
                  disabled={active}
                  className="w-full"
                  onClick={() => {
                    upgradeClinicPlan(currentClinic.id, p.id);
                    showToast(t("clinic.planUpdated"), "success");
                  }}
                >
                  {active ? "Active" : t("clinic.upgradePlan")}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
