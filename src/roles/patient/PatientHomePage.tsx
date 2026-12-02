import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  FlaskConical,
  Pill,
  ShoppingCart,
  Siren,
  Stethoscope,
  Video,
  Volume2,
} from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatDateTime, formatNumber } from "../../shared/utils/format";

export const PatientHomePage: React.FC = () => {
  const { currentPatient, state } = useAppStore();
  const { lang, t } = useT();

  const nextAppt = useMemo(() => {
    if (!currentPatient) return undefined;
    return state.appointments
      .filter(
        (a) =>
          a.patientId === currentPatient.id &&
          (a.status === "confirmed" || a.status === "in_progress" || a.status === "requested")
      )
      .sort((a, b) => new Date(a.slotStart).getTime() - new Date(b.slotStart).getTime())[0];
  }, [currentPatient, state.appointments]);

  const activeMedOrders = useMemo(() => {
    if (!currentPatient) return [];
    return state.medicineOrders.filter(
      (o) => o.patientId === currentPatient.id && o.status !== "delivered" && o.status !== "cancelled"
    );
  }, [currentPatient, state.medicineOrders]);

  const activeTestOrders = useMemo(() => {
    if (!currentPatient) return [];
    return state.testOrders.filter(
      (o) => o.patientId === currentPatient.id && o.status !== "report_ready"
    );
  }, [currentPatient, state.testOrders]);

  if (!currentPatient) return null;

  const nextDoctor = nextAppt ? state.doctors.find((d) => d.id === nextAppt.doctorId) : undefined;
  const cartCount = state.cart.reduce((sum, i) => sum + i.qty, 0);

  const quickActions = [
    {
      to: "/patient/doctors",
      title: t("patient.quickFindDoctor"),
      desc: t("patient.quickFindDoctorDesc"),
      icon: <Stethoscope className="w-5 h-5 text-teal-700 dark:text-teal-400" />,
      bg: "bg-teal-50 border-teal-200 dark:bg-teal-950/60 dark:border-teal-800",
    },
    {
      to: "/patient/medicines",
      title: t("patient.quickOrderMedicine"),
      desc: t("patient.quickOrderMedicineDesc"),
      icon: <Pill className="w-5 h-5 text-sky-700 dark:text-sky-400" />,
      bg: "bg-sky-50 border-sky-200 dark:bg-sky-950/60 dark:border-sky-800",
    },
    {
      to: "/patient/tests",
      title: t("patient.quickBookTest"),
      desc: t("patient.quickBookTestDesc"),
      icon: <FlaskConical className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />,
      bg: "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/60 dark:border-indigo-800",
    },
    {
      to: "/patient/emergency",
      title: t("patient.quickSos"),
      desc: t("patient.quickSosDesc"),
      icon: <Siren className="w-5 h-5 text-red-700 dark:text-red-400" />,
      bg: "bg-red-50 border-red-200 dark:bg-red-950/60 dark:border-red-800",
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header greeting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            {t("patient.greeting")} {lang === "bn" ? currentPatient.nameBn : currentPatient.name}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("patient.homeSubtitle")}</p>
        </div>
        {cartCount > 0 && (
          <Link to="/patient/cart">
            <Button variant="teal" size="sm" icon={<ShoppingCart className="w-4 h-4" />}>
              {t("nav.cart")} ({formatNumber(cartCount, lang)})
            </Button>
          </Link>
        )}
      </div>

      {/* 4 Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((qa) => (
          <Link
            key={qa.to}
            to={qa.to}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-teal-600 dark:hover:border-teal-500 transition-colors flex flex-col gap-2.5"
          >
            <span className={`w-10 h-10 rounded-lg border flex items-center justify-center ${qa.bg}`}>
              {qa.icon}
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{qa.title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{qa.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Next Appointment & Active Orders */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("patient.nextAppointment")}</h2>
            <Link to="/patient/appointments" className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline">
              {t("app.viewAll")}
            </Link>
          </div>
          {nextAppt && nextDoctor ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {lang === "bn" ? nextDoctor.nameBn : nextDoctor.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {lang === "bn" ? nextDoctor.specialtyBn : nextDoctor.specialty} ·{" "}
                    {lang === "bn" ? nextDoctor.cityBn : nextDoctor.city}
                  </p>
                </div>
                <Badge tone={getStatusVisual(nextAppt.status).tone} icon={getStatusVisual(nextAppt.status).icon}>
                  {t(`statuses.${nextAppt.status}`)}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  {nextAppt.mode === "video" ? <Video className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" /> : <Volume2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />}
                  {formatDateTime(nextAppt.slotStart, lang)}
                </span>
                {(nextAppt.status === "confirmed" || nextAppt.status === "in_progress") && (
                  <Link to={`/patient/call/${nextAppt.id}`}>
                    <Button variant="teal" size="sm">{t("patient.joinCall")}</Button>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="w-5 h-5" />}
              title={t("patient.noUpcomingAppt")}
              action={
                <Link to="/patient/doctors">
                  <Button variant="teal" size="sm">{t("patient.bookOneNow")}</Button>
                </Link>
              }
            />
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("patient.activeOrdersTitle")}</h2>
            <Link to="/patient/orders" className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline">
              {t("app.viewAll")}
            </Link>
          </div>
          {activeMedOrders.length === 0 && activeTestOrders.length === 0 ? (
            <EmptyState
              icon={<Pill className="w-5 h-5" />}
              title={t("patient.noActiveOrders")}
              action={
                <Link to="/patient/medicines">
                  <Button variant="secondary" size="sm">{t("patient.browseMedicines")}</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {activeMedOrders.slice(0, 2).map((o) => {
                const clinic = state.clinics.find((c) => c.id === o.clinicId);
                const vis = getStatusVisual(o.status);
                return (
                  <Link
                    key={o.id}
                    to="/patient/orders"
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-600 dark:hover:border-teal-500"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {clinic ? (lang === "bn" ? clinic.nameBn : clinic.name) : o.clinicId}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                        {formatNumber(o.items.length, lang)} items · {o.fulfilment}
                      </p>
                    </div>
                    <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${o.status}`)}</Badge>
                  </Link>
                );
              })}
              {activeTestOrders.slice(0, 2).map((to) => {
                const test = state.testCatalog.find((tc) => tc.id === to.testId);
                const vis = getStatusVisual(to.status);
                return (
                  <Link
                    key={to.id}
                    to="/patient/tests"
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-teal-600 dark:hover:border-teal-500"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {test ? (lang === "bn" ? test.nameBn : test.name) : to.testId}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">{to.collection}</p>
                    </div>
                    <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${to.status}`)}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Static Seasonal Health Tips */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("patient.healthTipsTitle")}</h2>
        <div className="grid md:grid-cols-3 gap-3">
          {[
            { title: t("patient.tip1Title"), body: t("patient.tip1Body") },
            { title: t("patient.tip2Title"), body: t("patient.tip2Body") },
            { title: t("patient.tip3Title"), body: t("patient.tip3Body") },
          ].map((tip) => (
            <Card key={tip.title} padding="sm">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{tip.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{tip.body}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
