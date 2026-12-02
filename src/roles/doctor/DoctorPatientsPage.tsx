import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Search, Tag, Users } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { SkeletonList } from "../../shared/components/Skeleton";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatConditionTag } from "../../shared/utils/conditionTags";
import { formatDate, formatNumber } from "../../shared/utils/format";

export const DoctorPatientsPage: React.FC = () => {
  const { currentDoctor, state } = useAppStore();
  const { lang, t } = useT();

  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 160);
    return () => window.clearTimeout(timer);
  }, []);

  const doctorPatients = useMemo(() => {
    if (!currentDoctor) return [];
    const patientIdsWithThisDoctor = new Set(
      state.appointments.filter((a) => a.doctorId === currentDoctor.id).map((a) => a.patientId)
    );

    return state.patients
      .filter((p) => patientIdsWithThisDoctor.has(p.id))
      .map((patient) => {
        const allVisits = state.appointments
          .filter((a) => a.patientId === patient.id && a.status !== "cancelled")
          .sort((a, b) => new Date(b.slotStart).getTime() - new Date(a.slotStart).getTime());
        const myVisitsCount = allVisits.filter((a) => a.doctorId === currentDoctor.id).length;
        const patientRx = state.prescriptions.filter((r) => r.patientId === patient.id);
        const tags = Array.from(
          new Set(patientRx.flatMap((r) => r.conditionTags ?? []))
        );
        const lastVisitDate = allVisits[0]?.slotStart ?? patientRx[0]?.createdAt;
        return {
          patient,
          totalVisits: allVisits.length,
          myVisitsCount,
          lastVisitDate,
          tags,
        };
      })
      .sort((a, b) => {
        const da = a.lastVisitDate ? new Date(a.lastVisitDate).getTime() : 0;
        const db = b.lastVisitDate ? new Date(b.lastVisitDate).getTime() : 0;
        return db - da;
      });
  }, [currentDoctor, state.appointments, state.patients, state.prescriptions]);

  const availableTags = useMemo(() => {
    return Array.from(new Set(doctorPatients.flatMap((item) => item.tags))).sort();
  }, [doctorPatients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctorPatients.filter((entry) => {
      const p = entry.patient;
      const matchesQuery =
        !q ||
        `${p.name} ${p.nameBn} ${p.phone} ${p.city} ${p.cityBn}`.toLowerCase().includes(q);
      const matchesTag =
        selectedTag === "all" ||
        entry.tags.some((tg) => tg.toLowerCase() === selectedTag.toLowerCase());
      return matchesQuery && matchesTag;
    });
  }, [doctorPatients, query, selectedTag]);

  if (!currentDoctor) return null;

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("doctor.patientsTitle")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          {t("doctor.patientHistorySub")}
        </p>
      </div>

      {/* Search and Tag filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("doctor.searchPatients")}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            aria-label={t("doctor.filterByTag")}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t("doctor.allTags")}</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                {formatConditionTag(tag, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonList rows={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title={t("app.noData")}
          action={
            (query || selectedTag !== "all") ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setSelectedTag("all");
                }}
              >
                {t("patient.clearFilters")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {filtered.map(({ patient, totalVisits, lastVisitDate, tags }) => (
            <Link key={patient.id} to={`/doctor/patients/${patient.id}`} className="block group">
              <Card className="h-full space-y-3 transition-colors group-hover:border-indigo-400 dark:group-hover:border-indigo-600">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-full text-white font-semibold flex items-center justify-center shrink-0 text-sm"
                      style={{ backgroundColor: patient.avatarColor }}
                    >
                      {(lang === "bn" ? patient.nameBn : patient.name).slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-700 dark:group-hover:text-indigo-400">
                        {lang === "bn" ? patient.nameBn : patient.name}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        {formatNumber(patient.age, lang)} {lang === "bn" ? "বছর" : "yrs"} ·{" "}
                        {patient.bloodGroup} · {lang === "bn" ? patient.cityBn : patient.city} ·{" "}
                        {lang === "bn" ? formatNumber(patient.phone, lang) : patient.phone}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0 mt-1" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    {t("doctor.lastVisit")}:{" "}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {lastVisitDate ? formatDate(lastVisitDate, lang) : t("app.none")}
                    </strong>
                  </span>
                  <span className="font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
                    {totalVisits === 1
                      ? t("doctor.singleVisitCount")
                      : t("doctor.visitsCount", { count: formatNumber(totalVisits, lang) })}
                  </span>
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tg) => (
                      <Badge key={tg} tone="indigo">
                        {formatConditionTag(tg, lang)}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
