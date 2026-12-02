import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Building2,
  FlaskConical,
  Pill,
  ShieldCheck,
  Siren,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { Badge } from "../shared/components/Badge";
import { Button } from "../shared/components/Button";
import { Card } from "../shared/components/Card";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";
import { useAppStore } from "../shared/store/AppStore";
import { formatNumber } from "../shared/utils/format";

export const LandingPage: React.FC = () => {
  const { state } = useAppStore();
  const { lang, t } = useT();

  const kpis = useMemo(() => {
    const totalStock = state.stock.reduce((sum, s) => sum + s.qty, 0);
    return {
      consults: state.appointments.length,
      doctors: state.doctors.length,
      stockUnits: totalStock,
      emergencies: state.emergencies.length,
    };
  }, [state.appointments.length, state.doctors.length, state.stock, state.emergencies.length]);

  const roleCards = [
    {
      role: "patient",
      title: t("landing.patientCardTitle"),
      desc: t("landing.patientCardDesc"),
      cta: t("landing.patientCardCta"),
      icon: <UserRound className="w-5 h-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />,
      btnVariant: "teal" as const,
    },
    {
      role: "doctor",
      title: t("landing.doctorCardTitle"),
      desc: t("landing.doctorCardDesc"),
      cta: t("landing.doctorCardCta"),
      icon: <Stethoscope className="w-5 h-5 text-indigo-700 dark:text-indigo-400" aria-hidden="true" />,
      btnVariant: "indigo" as const,
    },
    {
      role: "clinic",
      title: t("landing.clinicCardTitle"),
      desc: t("landing.clinicCardDesc"),
      cta: t("landing.clinicCardCta"),
      icon: <Building2 className="w-5 h-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />,
      btnVariant: "amber" as const,
    },
  ];

  const steps = [
    { title: t("landing.step1Title"), desc: t("landing.step1Desc"), icon: <Stethoscope className="w-4 h-4 text-teal-700 dark:text-teal-400" /> },
    { title: t("landing.step2Title"), desc: t("landing.step2Desc"), icon: <FlaskConical className="w-4 h-4 text-indigo-700 dark:text-indigo-400" /> },
    { title: t("landing.step3Title"), desc: t("landing.step3Desc"), icon: <Pill className="w-4 h-4 text-amber-700 dark:text-amber-400" /> },
    { title: t("landing.step4Title"), desc: t("landing.step4Desc"), icon: <Siren className="w-4 h-4 text-red-700 dark:text-red-400" /> },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                {t("app.sdgBadge")}
              </Badge>
              <span className="text-xs text-slate-600 dark:text-slate-400">{t("landing.eyebrow")}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 dark:text-white leading-[1.15] text-balance">
              {t("landing.heroTitle")}
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t("landing.heroSubtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/login?role=patient">
                <Button variant="teal" size="lg" icon={<ArrowRight className="w-4 h-4" />}>
                  {t("landing.ctaPrimary")}
                </Button>
              </Link>
              <Link to="/impact">
                <Button variant="secondary" size="lg">
                  {t("landing.ctaSecondary")}
                </Button>
              </Link>
            </div>
          </div>

          {/* Custom Editorial Healthcare Network Diagram (CSS Grid cards + SVG connector backdrop) */}
          <div className="lg:col-span-5 flex items-center">
            <div className="w-full h-full min-h-[320px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 sm:p-6 flex flex-col justify-between gap-4">
              <div
                className="relative grid grid-cols-3 grid-rows-3 place-items-center gap-2 sm:gap-3 py-3 min-h-[260px]"
                role="img"
                aria-label="Swastho Setu connected care diagram"
              >
                {/* Background grid & dashed connector lines behind the grid */}
                <svg
                  viewBox="0 0 400 280"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full z-0 text-slate-400 dark:text-slate-500"
                >
                  <defs>
                    <pattern id="hero-diag-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.14"
                        strokeWidth="0.8"
                      />
                    </pattern>
                  </defs>
                  <rect width="400" height="280" rx="14" fill="url(#hero-diag-grid)" />
                  <path
                    d="M 80 140 L 200 44 L 320 140 L 200 236 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.6"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <line
                    x1="80"
                    y1="140"
                    x2="320"
                    y2="140"
                    stroke="#0f766e"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />
                </svg>

                {/* Top: Specialist */}
                <div className="relative z-10 col-start-1 col-span-3 row-start-1 justify-self-center">
                  <div className="flex items-center gap-2 sm:gap-2.5 rounded-xl bg-white dark:bg-slate-900 border-[1.5px] border-indigo-600 dark:border-indigo-500 px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-xs">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <Stethoscope className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {t("landing.diagramSpecialistTitle")}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap mt-0.5">
                        {t("landing.diagramSpecialistSub")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Left: Patient */}
                <div className="relative z-10 col-start-1 row-start-2 justify-self-start">
                  <div className="flex items-center gap-2 sm:gap-2.5 rounded-xl bg-white dark:bg-slate-900 border-[1.5px] border-teal-700 dark:border-teal-500 px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-xs">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
                      <UserRound className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {t("landing.diagramPatientTitle")}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap mt-0.5">
                        {t("landing.diagramPatientSub")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right: Pharmacy & Lab */}
                <div className="relative z-10 col-start-3 row-start-2 justify-self-end">
                  <div className="flex items-center gap-2 sm:gap-2.5 rounded-xl bg-white dark:bg-slate-900 border-[1.5px] border-amber-600 dark:border-amber-500 px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-xs">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {t("landing.diagramClinicTitle")}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap mt-0.5">
                        {t("landing.diagramClinicSub")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom: Emergency SOS */}
                <div className="relative z-10 col-start-1 col-span-3 row-start-3 justify-self-center">
                  <div className="flex items-center gap-2 sm:gap-2.5 rounded-xl bg-white dark:bg-slate-900 border-[1.5px] border-red-600 dark:border-red-500 px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-xs">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <Siren className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {t("landing.diagramSosTitle")}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap mt-0.5">
                        {t("landing.diagramSosSub")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>{t("app.tagline")}</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">SDG 3.8</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Workspace KPI Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card padding="sm">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("landing.kpiConsults")}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">{formatNumber(kpis.consults, lang)}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("landing.kpiDoctors")}</p>
            <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 tabular-nums mt-1">{formatNumber(kpis.doctors, lang)}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("landing.kpiStockUnits")}</p>
            <p className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-1">{formatNumber(kpis.stockUnits, lang)}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("landing.kpiEmergencies")}</p>
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-1">{formatNumber(kpis.emergencies, lang)}</p>
          </Card>
        </div>
      </section>

      {/* Three Role Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("landing.roleSectionTitle")}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t("landing.roleSectionDesc")}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {roleCards.map((item) => (
            <Card key={item.role} className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
              <Link to={`/login?role=${item.role}`}>
                <Button variant={item.btnVariant} className="w-full">
                  {item.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works 4-step strip */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("landing.howTitle")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div key={s.title} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                  {s.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{s.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problems Addressed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("landing.problemTitle")}</h2>
        <div className="grid md:grid-cols-3 gap-5">
          <Card>
            <Activity className="w-5 h-5 text-slate-700 dark:text-slate-300 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("landing.problem1Title")}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{t("landing.problem1Desc")}</p>
          </Card>
          <Card>
            <Pill className="w-5 h-5 text-slate-700 dark:text-slate-300 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("landing.problem2Title")}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{t("landing.problem2Desc")}</p>
          </Card>
          <Card>
            <Siren className="w-5 h-5 text-slate-700 dark:text-slate-300 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("landing.problem3Title")}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{t("landing.problem3Desc")}</p>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
};
