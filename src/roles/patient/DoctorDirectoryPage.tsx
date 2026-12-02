import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Search, ShieldCheck, Stethoscope, Video, Volume2 } from "lucide-react";
import { CITIES } from "../../data/seed";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { EmptyState } from "../../shared/components/EmptyState";
import { SkeletonList } from "../../shared/components/Skeleton";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency, formatNumber } from "../../shared/utils/format";

export const DoctorDirectoryPage: React.FC = () => {
  const { state, getDoctorStats } = useAppStore();
  const { lang, t } = useT();

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [city, setCity] = useState("all");
  const [langFilter, setLangFilter] = useState<"all" | "en" | "bn">("all");
  const [maxFee, setMaxFee] = useState<number>(2000);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [audioOnly, setAudioOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"rating" | "fee" | "soonest" | "patients">("rating");

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  const specialties = useMemo(() => {
    const map = new Map<string, string>();
    state.doctors.forEach((d) => map.set(d.specialty, d.specialtyBn));
    return Array.from(map.entries());
  }, [state.doctors]);

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    const withStats = state.doctors
      .map((doc) => ({ doc, stats: getDoctorStats(doc.id) }))
      .filter(({ doc, stats }) => {
        if (q) {
          const hay = `${doc.name} ${doc.nameBn} ${doc.specialty} ${doc.specialtyBn} ${doc.city} ${doc.cityBn}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (specialty !== "all" && doc.specialty !== specialty) return false;
        if (city !== "all" && doc.city !== city) return false;
        if (langFilter !== "all" && !doc.languages.includes(langFilter)) return false;
        if (doc.fee > maxFee) return false;
        if (minRating > 0 && stats.ratingAvg < minRating) return false;
        if (onlineOnly && !doc.online) return false;
        if (audioOnly && !doc.audioOnly) return false;
        return true;
      });

    return withStats.sort((a, b) => {
      if (sortBy === "fee") return a.doc.fee - b.doc.fee;
      if (sortBy === "patients") return b.stats.patientsTreated - a.stats.patientsTreated;
      if (sortBy === "soonest") {
        return Number(b.doc.online) - Number(a.doc.online) || b.stats.ratingAvg - a.stats.ratingAvg;
      }
      return b.stats.ratingAvg - a.stats.ratingAvg;
    });
  }, [state.doctors, getDoctorStats, query, specialty, city, langFilter, maxFee, minRating, onlineOnly, audioOnly, sortBy]);

  const resetFilters = () => {
    setQuery("");
    setSpecialty("all");
    setCity("all");
    setLangFilter("all");
    setMaxFee(2000);
    setMinRating(0);
    setOnlineOnly(false);
    setAudioOnly(false);
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("patient.doctorDirectoryTitle")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("patient.doctorDirectorySub")}</p>
      </div>

      {/* AI Specialist Finder Entry Card */}
      <Card className="bg-slate-900 dark:bg-slate-900 text-white border-slate-900 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">{t("patient.aiSpecialistCardTitle")}</h2>
              <Badge tone="info">{t("ai.comingSoonBadge")}</Badge>
            </div>
            <p className="text-xs text-slate-300 mt-1">{t("patient.aiSpecialistCardDesc")}</p>
          </div>
        </div>
        <Link to="/patient/doctors/ai-finder" className="shrink-0">
          <Button variant="teal" size="sm">{t("patient.openAiFinder")}</Button>
        </Link>
      </Card>

      {/* Search and Filters */}
      <Card padding="sm" className="space-y-3">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("patient.searchDoctorsPlaceholder")}
              aria-label={t("patient.searchDoctorsPlaceholder")}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            aria-label={t("patient.specialtyFilter")}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t("patient.specialtyFilter")}: {t("app.all")}</option>
            {specialties.map(([enName, bnName]) => (
              <option key={enName} value={enName}>
                {lang === "bn" ? bnName : enName}
              </option>
            ))}
          </select>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label={t("patient.cityFilter")}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t("patient.cityFilter")}: {t("app.all")}</option>
            {CITIES.map((c) => (
              <option key={c.en} value={c.en}>
                {lang === "bn" ? c.bn : c.en}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value as "all" | "en" | "bn")}
              aria-label={t("patient.langFilter")}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="all">{t("patient.langFilter")}: {t("app.all")}</option>
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>

            <select
              value={maxFee}
              onChange={(e) => setMaxFee(Number(e.target.value))}
              aria-label={t("patient.maxFeeFilter")}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 tabular-nums"
            >
              <option value={2000}>{t("patient.maxFeeFilter")}: {formatCurrency(2000, lang)}</option>
              <option value={1000}>{t("patient.maxFeeFilter")}: {formatCurrency(1000, lang)}</option>
              <option value={600}>{t("patient.maxFeeFilter")}: {formatCurrency(600, lang)}</option>
              <option value={450}>{t("patient.maxFeeFilter")}: {formatCurrency(450, lang)}</option>
            </select>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              aria-label={t("ratings.minRating")}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 tabular-nums"
            >
              <option value={0}>{t("ratings.minRating")}: {t("ratings.minRatingAny")}</option>
              <option value={3}>{t("ratings.minRating")}: {formatNumber(3, lang)}.0+</option>
              <option value={4}>{t("ratings.minRating")}: {formatNumber(4, lang)}.0+</option>
              <option value={4.5}>{t("ratings.minRating")}: {formatNumber(4, lang)}.{formatNumber(5, lang)}+</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlineOnly((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                onlineOnly
                  ? "bg-teal-700 text-white border-teal-700"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
              }`}
            >
              {t("patient.onlineOnly")}
            </button>

            <button
              type="button"
              onClick={() => setAudioOnly((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                audioOnly
                  ? "bg-teal-700 text-white border-teal-700"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700"
              }`}
            >
              {t("patient.audioCapable")}
            </button>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "rating" | "fee" | "soonest" | "patients")}
            aria-label={t("patient.sortBy")}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            <option value="rating">{t("patient.sortBy")}: {t("patient.sortRating")}</option>
            <option value="patients">{t("patient.sortBy")}: {t("ratings.sortPatients")}</option>
            <option value="fee">{t("patient.sortBy")}: {t("patient.sortFeeLow")}</option>
            <option value="soonest">{t("patient.sortBy")}: {t("patient.sortSoonest")}</option>
          </select>
        </div>
      </Card>

      {/* Doctor List */}
      {loading ? (
        <SkeletonList rows={4} />
      ) : filteredDoctors.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="w-5 h-5" />}
          title={t("patient.noDoctorsMatch")}
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              {t("patient.clearFilters")}
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredDoctors.map(({ doc }) => (
            <Card key={doc.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl text-white font-bold text-base flex items-center justify-center shrink-0"
                      style={{ backgroundColor: doc.avatarColor }}
                    >
                      {(lang === "bn" ? doc.nameBn : doc.name).slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {lang === "bn" ? doc.nameBn : doc.name}
                      </h2>
                      <p className="text-xs font-medium text-teal-800 dark:text-teal-400">
                        {lang === "bn" ? doc.specialtyBn : doc.specialty}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{doc.degrees}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatCurrency(doc.fee, lang)}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === "bn" ? doc.cityBn : doc.city}
                    </p>
                  </div>
                </div>

                <DoctorStats doctorId={doc.id} experienceYears={doc.experienceYears} />

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Video className="w-3 h-3" aria-hidden="true" />
                    {doc.audioOnly && <Volume2 className="w-3 h-3" aria-hidden="true" />}
                  </span>
                  {doc.verified && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {t("app.verified")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className={`text-xs font-medium ${doc.online ? "text-emerald-700 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}`}>
                  {doc.online ? t("patient.onlineOnly") : "Scheduled"}
                </span>
                <Link to={`/patient/doctors/${doc.id}`}>
                  <Button variant="teal" size="sm">{t("patient.bookConsultation")}</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
