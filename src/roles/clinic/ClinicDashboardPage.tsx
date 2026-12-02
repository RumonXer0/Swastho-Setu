import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { STATIC_CLINIC_SALES_CHART } from "../../data/seed";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { daysUntil, formatNumber } from "../../shared/utils/format";

export const ClinicDashboardPage: React.FC = () => {
  const { currentClinic, state } = useAppStore();
  const { lang, t } = useT();

  const stats = useMemo(() => {
    if (!currentClinic) return { pendingOrders: 0, lowStock: 0, expiring: 0, testsQueue: 0 };
    const myStock = state.stock.filter((s) => s.clinicId === currentClinic.id);
    return {
      pendingOrders: state.medicineOrders.filter(
        (o) => o.clinicId === currentClinic.id && o.status !== "delivered" && o.status !== "cancelled"
      ).length,
      lowStock: myStock.filter((s) => s.qty < 10).length,
      expiring: myStock.filter((s) => daysUntil(s.expiryDate) <= 30).length,
      testsQueue: state.testOrders.filter(
        (to) => to.clinicId === currentClinic.id && to.status !== "report_ready"
      ).length,
    };
  }, [currentClinic, state.stock, state.medicineOrders, state.testOrders]);

  if (!currentClinic) return null;

  const maxOrders = Math.max(...STATIC_CLINIC_SALES_CHART.map((d) => d.orders));
  const isPharmacy = currentClinic.kind === "pharmacy" || currentClinic.kind === "both";
  const isLab = currentClinic.kind === "lab" || currentClinic.kind === "both";

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("clinic.dashboardTitle")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("clinic.dashboardSub")}</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("clinic.pendingOrders")}</p>
          <p className="text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-1">
            {formatNumber(stats.pendingOrders, lang)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("clinic.lowStockAlerts")}</p>
          <p className="text-2xl font-bold text-red-700 dark:text-red-400 tabular-nums mt-1">
            {formatNumber(stats.lowStock, lang)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("clinic.expiringSoon")}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {formatNumber(stats.expiring, lang)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("clinic.todayTests")}</p>
          <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 tabular-nums mt-1">
            {formatNumber(stats.testsQueue, lang)}
          </p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("clinic.salesChartTitle")}</h2>
          <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2">
            {STATIC_CLINIC_SALES_CHART.map((bar) => {
              const pct = Math.round((bar.orders / maxOrders) * 100);
              return (
                <div key={bar.dayEn} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    {formatNumber(bar.orders, lang)}
                  </span>
                  <div
                    className="w-full max-w-[36px] bg-amber-600 dark:bg-amber-500 rounded-t-md"
                    style={{ height: `${Math.max(12, pct)}%` }}
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    {lang === "bn" ? bar.dayBn : bar.dayEn}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("app.actions")}</h2>
          <div className="grid gap-2.5">
            {isPharmacy && (
              <>
                <Link to="/clinic/orders">
                  <Button variant="amber" className="w-full justify-between">
                    <span>{t("clinic.ordersTitle")}</span>
                    <span className="tabular-nums">{formatNumber(stats.pendingOrders, lang)}</span>
                  </Button>
                </Link>
                <Link to="/clinic/inventory">
                  <Button variant="secondary" className="w-full justify-between">
                    <span>{t("clinic.inventoryTitle")}</span>
                    <span className="tabular-nums">{formatNumber(stats.lowStock, lang)}</span>
                  </Button>
                </Link>
              </>
            )}
            {isLab && (
              <Link to="/clinic/tests">
                <Button variant="secondary" className="w-full justify-between">
                  <span>{t("clinic.testsTitle")}</span>
                  <span className="tabular-nums">{formatNumber(stats.testsQueue, lang)}</span>
                </Button>
              </Link>
            )}
            <Link to="/clinic/emergency">
              <Button variant="danger" className="w-full">
                {t("clinic.emergencyBoardTitle")}
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};
