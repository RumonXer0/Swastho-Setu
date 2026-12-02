import React from "react";
import { ArrowRight, Bot, ShieldCheck } from "lucide-react";
import { Badge } from "../shared/components/Badge";
import { Card } from "../shared/components/Card";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";

export const ImpactPage: React.FC = () => {
  const { t } = useT();

  const metrics = [
    { label: t("impact.metric1Label"), value: t("impact.metric1Value") },
    { label: t("impact.metric2Label"), value: t("impact.metric2Value") },
    { label: t("impact.metric3Label"), value: t("impact.metric3Value") },
    { label: t("impact.metric4Label"), value: t("impact.metric4Value") },
    { label: t("impact.metric5Label"), value: t("impact.metric5Value") },
  ];

  const comparisons = [
    { before: t("impact.b1Before"), after: t("impact.b1After") },
    { before: t("impact.b2Before"), after: t("impact.b2After") },
    { before: t("impact.b3Before"), after: t("impact.b3After") },
  ];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="max-w-3xl space-y-3">
          <Badge tone="teal" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
            {t("impact.eyebrow")}
          </Badge>
          <h1 className="text-3xl font-bold text-slate-950 tracking-tight text-balance">
            {t("impact.title")}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-xl p-4">
            {t("impact.sdgStatement")}
          </p>
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
            {t("impact.pilotBanner")}
          </p>
        </div>

        {/* Pilot Target Metrics */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {metrics.map((m) => (
            <Card key={m.label} padding="md">
              <p className="text-xs text-slate-600 leading-snug">{m.label}</p>
              <p className="text-2xl font-bold text-teal-800 tabular-nums mt-2">{m.value}</p>
            </Card>
          ))}
        </section>

        {/* Before vs After */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">{t("impact.beforeAfterTitle")}</h2>
          <div className="grid gap-4">
            {comparisons.map((c, idx) => (
              <Card key={idx} className="grid md:grid-cols-11 gap-4 items-center">
                <div className="md:col-span-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">Before</p>
                  <p className="text-sm text-slate-700">{c.before}</p>
                </div>
                <div className="md:col-span-1 flex justify-center text-teal-700">
                  <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" aria-hidden="true" />
                </div>
                <div className="md:col-span-5 p-3.5 rounded-lg bg-teal-50 border border-teal-200">
                  <p className="text-[11px] font-semibold text-teal-800 mb-1">After</p>
                  <p className="text-sm text-slate-900 font-medium">{c.after}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Methodology & AI Note */}
        <div className="grid md:grid-cols-2 gap-5">
          <Card>
            <h2 className="text-base font-semibold text-slate-900">{t("impact.methodologyTitle")}</h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{t("impact.methodologyBody")}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-4 h-4 text-slate-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">{t("impact.aiNoteTitle")}</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{t("impact.aiNoteBody")}</p>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
};
