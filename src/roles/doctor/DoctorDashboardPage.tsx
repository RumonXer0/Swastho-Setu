import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Calendar, Video, Volume2 } from "lucide-react";
import { STATIC_WEEKLY_CONSULT_CHART } from "../../data/seed";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { EmptyState } from "../../shared/components/EmptyState";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatDateTime, formatNumber } from "../../shared/utils/format";

export const DoctorDashboardPage: React.FC = () => {
  const { currentDoctor, state } = useAppStore();
  const { lang, t } = useT();

  const myAppts = useMemo(() => {
    if (!currentDoctor) return [];
    return state.appointments.filter((a) => a.doctorId === currentDoctor.id);
  }, [currentDoctor, state.appointments]);

  if (!currentDoctor) return null;

  const pendingCount = myAppts.filter((a) => a.status === "requested").length;
  const activeCount = myAppts.filter((a) => a.status === "confirmed" || a.status === "in_progress").length;
  const completedCount = myAppts.filter((a) => a.status === "completed").length;

  const nextAppt = myAppts
    .filter((a) => a.status === "in_progress" || a.status === "confirmed")
    .sort((a, b) => new Date(a.slotStart).getTime() - new Date(b.slotStart).getTime())[0];

  const nextPatient = nextAppt ? state.patients.find((p) => p.id === nextAppt.patientId) : undefined;
  const maxBar = Math.max(...STATIC_WEEKLY_CONSULT_CHART.map((d) => d.count));

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {t("doctor.dashboardTitle")}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("doctor.dashboardSub")}</p>
        </div>
        <Card padding="sm" className="flex flex-wrap items-center gap-4">
          <DoctorStats doctorId={currentDoctor.id} size="lg" />
          <Link to="/doctor/reviews" className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline">
            {t("nav.reviews")}
          </Link>
        </Card>
      </div>

      {/* KPI Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("doctor.todayAppts")}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {formatNumber(activeCount, lang)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("doctor.pendingRequests")}</p>
          <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 tabular-nums mt-1">
            {formatNumber(pendingCount, lang)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("doctor.completedWeek")}</p>
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
            {formatNumber(completedCount + 12, lang)}
          </p>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Next Patient Card */}
        <Card className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("doctor.nextPatient")}</h2>
            <Link to="/doctor/appointments" className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline">
              {t("app.viewAll")}
            </Link>
          </div>
          {nextAppt && nextPatient ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {lang === "bn" ? nextPatient.nameBn : nextPatient.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {lang === "bn" ? nextPatient.cityBn : nextPatient.city} · {nextPatient.bloodGroup}
                  </p>
                </div>
                <Badge tone={getStatusVisual(nextAppt.status).tone} icon={getStatusVisual(nextAppt.status).icon}>
                  {t(`statuses.${nextAppt.status}`)}
                </Badge>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{nextAppt.symptoms}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {nextAppt.mode === "video" ? (
                    <Video className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-400" />
                  )}
                  {formatDateTime(nextAppt.slotStart, lang)}
                </span>
                <Link to={`/doctor/consult/${nextAppt.id}`}>
                  <Button variant="indigo" size="sm">{t("doctor.openConsult")}</Button>
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="w-5 h-5" />}
              title={t("doctor.noNextPatient")}
              action={
                <Link to="/doctor/appointments">
                  <Button variant="secondary" size="sm">{t("doctor.queueTitle")}</Button>
                </Link>
              }
            />
          )}
        </Card>

        {/* Weekly Volume Static Chart */}
        <Card className="lg:col-span-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("doctor.weeklyVolumeTitle")}</h2>
          <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2">
            {STATIC_WEEKLY_CONSULT_CHART.map((bar) => {
              const pct = Math.round((bar.count / maxBar) * 100);
              return (
                <div key={bar.dayEn} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    {formatNumber(bar.count, lang)}
                  </span>
                  <div
                    className="w-full max-w-[36px] bg-indigo-600 dark:bg-indigo-500 rounded-t-md transition-all"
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
      </div>
    </div>
  );
};
