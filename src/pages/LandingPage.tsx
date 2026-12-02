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
      icon: <UserRound className="w-5 h-5 text-teal-700" aria-hidden="true" />,
      btnVariant: "teal" as const,
    },
    {
      role: "doctor",
      title: t("landing.doctorCardTitle"),
      desc: t("landing.doctorCardDesc"),
      cta: t("landing.doctorCardCta"),
      icon: <Stethoscope className="w-5 h-5 text-indigo-700" aria-hidden="true" />,
      btnVariant: "indigo" as const,
    },
    {
      role: "clinic",
      title: t("landing.clinicCardTitle"),
      desc: t("landing.clinicCardDesc"),
      cta: t("landing.clinicCardCta"),
      icon: <Building2 className="w-5 h-5 text-amber-700" aria-hidden="true" />,
      btnVariant: "amber" as const,
    },
  ];

  const steps = [
    { title: t("landing.step1Title"), desc: t("landing.step1Desc"), icon: <Stethoscope className="w-4 h-4 text-teal-700" /> },
    { title: t("landing.step2Title"), desc: t("landing.step2Desc"), icon: <FlaskConical className="w-4 h-4 text-indigo-700" /> },
    { title: t("landing.step3Title"), desc: t("landing.step3Desc"), icon: <Pill className="w-4 h-4 text-amber-700" /> },
    { title: t("landing.step4Title"), desc: t("landing.step4Desc"), icon: <Siren className="w-4 h-4 text-red-700" /> },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                {t("app.sdgBadge")}
              </Badge>
              <span className="text-xs text-slate-600">{t("landing.eyebrow")}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 leading-[1.15] text-balance">
              {t("landing.heroTitle")}
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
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

          {/* Custom Editorial Healthcare Network SVG Illustration (No identifiable people photos) */}
          <div className="lg:col-span-5 flex items-center">
            <div className="w-full h-full min-h-[280px] rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between">
              <svg viewBox="0 0 380 240" className="w-full h-auto" role="img" aria-label="Swastho Setu connected care diagram">
                <defs>
                  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e2e8f0" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="380" height="240" rx="14" fill="url(#grid)" />

                {/* Connecting care lines */}
                <path d="M 90 120 L 190 55 L 290 120 L 190 185 Z" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />
                <line x1="90" y1="120" x2="290" y2="120" stroke="#0f766e" strokeWidth="1.5" strokeOpacity="0.45" />

                {/* Patient Node */}
                <g transform="translate(30, 92)">
                  <rect width="120" height="56" rx="10" fill="#ffffff" stroke="#0f766e" strokeWidth="1.5" />
                  <circle cx="24" cy="28" r="12" fill="#ccfbf1" />
                  <path d="M24 23v10M19 28h10" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
                  <text x="44" y="25" fontSize="11" fontWeight="700" fill="#0f172a">Patient</text>
                  <text x="44" y="40" fontSize="9.5" fill="#475569">Bogura · Pabna</text>
                </g>

                {/* Doctor Node */}
                <g transform="translate(130, 20)">
                  <rect width="120" height="54" rx="10" fill="#ffffff" stroke="#4338ca" strokeWidth="1.5" />
                  <circle cx="24" cy="27" r="12" fill="#e0e7ff" />
                  <circle cx="24" cy="27" r="4" fill="#4338ca" />
                  <text x="44" y="24" fontSize="11" fontWeight="700" fill="#0f172a">Specialist</text>
                  <text x="44" y="39" fontSize="9.5" fill="#475569">Audio / Video Rx</text>
                </g>

                {/* Clinic & Pharmacy Node */}
                <g transform="translate(230, 92)">
                  <rect width="124" height="56" rx="10" fill="#ffffff" stroke="#d97706" strokeWidth="1.5" />
                  <circle cx="24" cy="28" r="12" fill="#fef3c7" />
                  <rect x="19" y="23" width="10" height="10" rx="2" fill="#d97706" />
                  <text x="44" y="25" fontSize="11" fontWeight="700" fill="#0f172a">Pharmacy &amp; Lab</text>
                  <text x="44" y="40" fontSize="9.5" fill="#475569">Live Stock · Tests</text>
                </g>

                {/* Emergency Node */}
                <g transform="translate(124, 162)">
                  <rect width="132" height="52" rx="10" fill="#ffffff" stroke="#dc2626" strokeWidth="1.5" />
                  <circle cx="24" cy="26" r="11" fill="#fee2e2" />
                  <path d="M24 20l4 8h-8z" fill="#dc2626" />
                  <text x="42" y="24" fontSize="11" fontWeight="700" fill="#0f172a">Emergency SOS</text>
                  <text x="42" y="38" fontSize="9.5" fill="#475569">Blood &amp; Cold-Chain</text>
                </g>
              </svg>
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span>{t("app.tagline")}</span>
                <span className="font-mono tabular-nums text-slate-500">SDG 3.8</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Workspace KPI Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card padding="sm">
            <p className="text-xs text-slate-500">{t("landing.kpiConsults")}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{formatNumber(kpis.consults, lang)}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500">{t("landing.kpiDoctors")}</p>
            <p className="text-2xl font-bold text-indigo-700 tabular-nums mt-1">{formatNumber(kpis.doctors, lang)}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500">{t("landing.kpiStockUnits")}</p>
            <p className="text-2xl font-bold text-teal-700 tabular-nums mt-1">{formatNumber(kpis.stockUnits, lang)}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500">{t("landing.kpiEmergencies")}</p>
            <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{formatNumber(kpis.emergencies, lang)}</p>
          </Card>
        </div>
      </section>

      {/* Three Role Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t("landing.roleSectionTitle")}</h2>
          <p className="text-sm text-slate-600 mt-1">{t("landing.roleSectionDesc")}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {roleCards.map((item) => (
            <Card key={item.role} className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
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
      <section className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t("landing.howTitle")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div key={s.title} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                  {s.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problems Addressed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t("landing.problemTitle")}</h2>
        <div className="grid md:grid-cols-3 gap-5">
          <Card>
            <Activity className="w-5 h-5 text-slate-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">{t("landing.problem1Title")}</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t("landing.problem1Desc")}</p>
          </Card>
          <Card>
            <Pill className="w-5 h-5 text-slate-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">{t("landing.problem2Title")}</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t("landing.problem2Desc")}</p>
          </Card>
          <Card>
            <Siren className="w-5 h-5 text-slate-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">{t("landing.problem3Title")}</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t("landing.problem3Desc")}</p>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
};
