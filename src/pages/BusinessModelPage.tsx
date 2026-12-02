import React, { useState } from "react";
import { Bot, Check, Minus } from "lucide-react";
import { Badge } from "../shared/components/Badge";
import { Card } from "../shared/components/Card";
import { PublicLayout } from "../shared/components/PublicLayout";
import { useT } from "../shared/i18n/useT";
import { formatCurrency, formatNumber } from "../shared/utils/format";

export const BusinessModelPage: React.FC = () => {
  const { lang, t } = useT();

  // Editable assumption constants
  const [avgOrderVal, setAvgOrderVal] = useState(550);
  const [commissionPct, setCommissionPct] = useState(4.5);
  const [avgConsultFee, setAvgConsultFee] = useState(500);
  const [consultPct, setConsultPct] = useState(10);
  const [costToServe, setCostToServe] = useState(9);

  const contributionOrder = (avgOrderVal * commissionPct) / 100 - costToServe;
  const contributionConsult = (avgConsultFee * consultPct) / 100 - costToServe;

  const streams = [
    { title: t("business.s1Title"), desc: t("business.s1Desc") },
    { title: t("business.s2Title"), desc: t("business.s2Desc") },
    { title: t("business.s3Title"), desc: t("business.s3Desc") },
    { title: t("business.s4Title"), desc: t("business.s4Desc") },
    { title: t("business.s5Title"), desc: t("business.s5Desc") },
  ];

  const tierFeatures = [
    { feature: lang === "bn" ? "মাসিক মূল্য" : "Monthly fee", free: t("business.tierPriceFree"), growth: t("business.tierPriceGrowth"), pro: t("business.tierPricePro") },
    { feature: lang === "bn" ? "সর্বোচ্চ মজুদ SKU" : "Tracked stock SKUs", free: "150", growth: "1,500", pro: "Unlimited" },
    { feature: lang === "bn" ? "মেয়াদ ও কোল্ড-চেইন সতর্কতা" : "Expiry & cold-chain alerts", free: false, growth: true, pro: true },
    { feature: lang === "bn" ? "ডায়াগনস্টিক রিপোর্ট সারি" : "Lab test queue & report PDF", free: false, growth: true, pro: true },
    { feature: lang === "bn" ? "জরুরি বোর্ড অগ্রাধিকার" : "Priority Emergency Board", free: false, growth: false, pro: true },
  ];

  const competitors = [
    { capability: lang === "bn" ? "দূরবর্তী ডাক্তার + স্থানীয় ফার্মেসি স্টক সংযোগ" : "Telemedicine + live local pharmacy stock", ss: true, tele: false, walk: false },
    { capability: lang === "bn" ? "প্রেসক্রিপশন থেকে ১-ক্লিক ওষুধ রিজার্ভ" : "1-click Rx-to-pharmacy reservation", ss: true, tele: false, walk: false },
    { capability: lang === "bn" ? "জরুরি রক্ত ও কোল্ড-চেইন বোর্ড" : "Emergency blood & cold-chain board", ss: true, tele: false, walk: false },
    { capability: lang === "bn" ? "কম-ব্যান্ডউইথ ২জি/৩জি অডিও পরামর্শ" : "Low-bandwidth 2G/3G audio visits", ss: true, tele: true, walk: false },
    { capability: lang === "bn" ? "আঞ্চলিক ল্যাব নমুনা সংগ্রহ ট্র্যাকিং" : "Regional lab collection tracking", ss: true, tele: false, walk: true },
  ];

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="max-w-3xl space-y-3">
          <Badge tone="amber">{t("business.eyebrow")}</Badge>
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white tracking-tight text-balance">
            {t("business.title")}
          </h1>
          <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-lg px-3.5 py-2">
            {t("business.assumptionsBanner")}
          </p>
        </div>

        {/* 5 Revenue Streams */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("business.streamsTitle")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {streams.map((s) => (
              <Card key={s.title}>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{s.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{s.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* SaaS Tier Matrix */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("business.tiersTitle")}</h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <th className="px-4 py-3">Capability</th>
                  <th className="px-4 py-3">{t("business.tierFree")}</th>
                  <th className="px-4 py-3 text-teal-800 dark:text-teal-400">{t("business.tierGrowth")}</th>
                  <th className="px-4 py-3 text-amber-800 dark:text-amber-400">{t("business.tierPro")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {tierFeatures.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{row.feature}</td>
                    {[row.free, row.growth, row.pro].map((val, idx) => (
                      <td key={idx} className="px-4 py-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {typeof val === "boolean" ? (
                          val ? (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-label="Included" />
                          ) : (
                            <Minus className="w-4 h-4 text-slate-300 dark:text-slate-600" aria-label="Not included" />
                          )
                        ) : (
                          val
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Interactive Unit Economics Assumptions */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("business.unitTitle")}</h2>
          <Card className="grid lg:grid-cols-2 gap-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ue-aov" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("business.avgOrderVal")}
                </label>
                <input
                  id="ue-aov"
                  type="number"
                  min={50}
                  value={avgOrderVal}
                  onChange={(e) => setAvgOrderVal(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ue-comm" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("business.commissionPct")}
                </label>
                <input
                  id="ue-comm"
                  type="number"
                  step="0.5"
                  min={0}
                  value={commissionPct}
                  onChange={(e) => setCommissionPct(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ue-cfee" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("business.avgConsultFee")}
                </label>
                <input
                  id="ue-cfee"
                  type="number"
                  min={50}
                  value={avgConsultFee}
                  onChange={(e) => setAvgConsultFee(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="ue-cpct" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("business.consultFeePct")}
                </label>
                <input
                  id="ue-cpct"
                  type="number"
                  step="0.5"
                  min={0}
                  value={consultPct}
                  onChange={(e) => setConsultPct(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ue-cost" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("business.costToServe")}
                </label>
                <input
                  id="ue-cost"
                  type="number"
                  min={0}
                  value={costToServe}
                  onChange={(e) => setCostToServe(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-5 flex flex-col justify-center space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
                <span className="text-sm text-slate-700 dark:text-slate-300">{t("business.contributionPerOrder")}</span>
                <span className="text-xl font-bold text-teal-800 dark:text-teal-400 tabular-nums">
                  {formatCurrency(contributionOrder, lang)} ({formatNumber(commissionPct, lang)}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700 dark:text-slate-300">{t("business.contributionPerConsult")}</span>
                <span className="text-xl font-bold text-indigo-800 dark:text-indigo-400 tabular-nums">
                  {formatCurrency(contributionConsult, lang)} ({formatNumber(consultPct, lang)}%)
                </span>
              </div>
            </div>
          </Card>
        </section>

        {/* Market & GTM */}
        <div className="grid md:grid-cols-2 gap-5">
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("business.marketTitle")}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{t("business.marketBody")}</p>
          </Card>
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("business.gtmTitle")}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{t("business.gtmBody")}</p>
          </Card>
        </div>

        {/* Competitive Differentiation */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("business.compTitle")}</h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <th className="px-4 py-3">Capability</th>
                  <th className="px-4 py-3 text-teal-800 dark:text-teal-400">{t("business.compPlatform")}</th>
                  <th className="px-4 py-3">{t("business.compGenericTele")}</th>
                  <th className="px-4 py-3">{t("business.compTraditional")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {competitors.map((c) => (
                  <tr key={c.capability}>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{c.capability}</td>
                    {[c.ss, c.tele, c.walk].map((ok, i) => (
                      <td key={i} className="px-4 py-3">
                        {ok ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Minus className="w-4 h-4 text-slate-300 dark:text-slate-600" />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Risks & AI note */}
        <div className="grid md:grid-cols-2 gap-5">
          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("business.risksTitle")}</h2>
            <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>{t("business.r1")}</li>
              <li>{t("business.r2")}</li>
              <li>{t("business.r3")}</li>
            </ul>
          </Card>
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-4 h-4 text-slate-700 dark:text-slate-300" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("business.aiNoteTitle")}</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t("business.aiNoteBody")}</p>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
};
