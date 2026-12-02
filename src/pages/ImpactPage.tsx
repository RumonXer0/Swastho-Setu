import React, { useState } from "react";
import { ArrowRight, Bot, ShieldCheck } from "lucide-react";
import { Badge } from "../shared/components/Badge";
import { Card } from "../shared/components/Card";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";
import { formatNumber } from "../shared/utils/format";

const DIVISION_UPAZILAS = [
  { id: "rajshahi", en: "Rajshahi Division", bn: "রাজশাহী বিভাগ", upazilas: 67 },
  { id: "dhaka", en: "Dhaka Division", bn: "ঢাকা বিভাগ", upazilas: 89 },
  { id: "chattogram", en: "Chattogram Division", bn: "চট্টগ্রাম বিভাগ", upazilas: 103 },
  { id: "khulna", en: "Khulna Division", bn: "খুলনা বিভাগ", upazilas: 59 },
  { id: "rangpur", en: "Rangpur Division", bn: "রংপুর বিভাগ", upazilas: 58 },
  { id: "sylhet", en: "Sylhet Division", bn: "সিলেট বিভাগ", upazilas: 41 },
  { id: "barishal", en: "Barishal Division", bn: "বরিশাল বিভাগ", upazilas: 42 },
  { id: "mymensingh", en: "Mymensingh Division", bn: "ময়মনসিংহ বিভাগ", upazilas: 36 },
] as const;

type DivisionId = (typeof DIVISION_UPAZILAS)[number]["id"];

export const ImpactPage: React.FC = () => {
  const { lang, t } = useT();
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>("rajshahi");

  const selectedDivision =
    DIVISION_UPAZILAS.find((d) => d.id === selectedDivisionId) ?? DIVISION_UPAZILAS[0];

  const staticMetrics = [
    { label: t("impact.metric1Label"), value: t("impact.metric1Value") },
    { label: t("impact.metric2Label"), value: t("impact.metric2Value") },
    { label: t("impact.metric3Label"), value: t("impact.metric3Value") },
    { label: t("impact.metric4Label"), value: t("impact.metric4Value") },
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
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white tracking-tight text-balance">
            {t("impact.title")}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            {t("impact.sdgStatement")}
          </p>
          <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-lg px-3.5 py-2">
            {t("impact.pilotBanner")}
          </p>
        </div>

        {/* Pilot Target Metrics */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {staticMetrics.map((m) => (
            <Card key={m.label} padding="md">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">{m.label}</p>
              <p className="text-2xl font-bold text-teal-800 dark:text-teal-400 tabular-nums mt-2">{m.value}</p>
            </Card>
          ))}
          <Card padding="md" className="flex flex-col justify-between">
            <div className="space-y-1.5">
              <label
                htmlFor="impact-division-select"
                className="block text-xs text-slate-600 dark:text-slate-400 leading-snug"
              >
                {t("impact.metric5SelectLabel")}
              </label>
              <select
                id="impact-division-select"
                value={selectedDivisionId}
                onChange={(e) => setSelectedDivisionId(e.target.value as DivisionId)}
                className="w-full px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
              >
                {DIVISION_UPAZILAS.map((div) => (
                  <option key={div.id} value={div.id}>
                    {lang === "bn" ? div.bn : div.en}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-2xl font-bold text-teal-800 dark:text-teal-400 tabular-nums mt-2">
              {t("impact.upazilasValue", { count: formatNumber(selectedDivision.upazilas, lang) })}
            </p>
          </Card>
        </section>

        {/* Before vs After */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("impact.beforeAfterTitle")}</h2>
          <div className="grid gap-4">
            {comparisons.map((c, idx) => (
              <Card key={idx} className="grid md:grid-cols-11 gap-4 items-center">
                <div className="md:col-span-5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">Before</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{c.before}</p>
                </div>
                <div className="md:col-span-1 flex justify-center text-teal-700 dark:text-teal-400">
                  <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" aria-hidden="true" />
                </div>
                <div className="md:col-span-5 p-3.5 rounded-lg bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800">
                  <p className="text-[11px] font-semibold text-teal-800 dark:text-teal-300 mb-1">After</p>
                  <p className="text-sm text-slate-900 dark:text-slate-100 font-medium">{c.after}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Methodology & AI Note */}
        <div className="grid md:grid-cols-2 gap-5">
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("impact.methodologyTitle")}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{t("impact.methodologyBody")}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-4 h-4 text-slate-700 dark:text-slate-300" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("impact.aiNoteTitle")}</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t("impact.aiNoteBody")}</p>
          </Card>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
          {t("impact.sampleCountsNote")}
        </p>
      </div>
    </PublicLayout>
  );
};
