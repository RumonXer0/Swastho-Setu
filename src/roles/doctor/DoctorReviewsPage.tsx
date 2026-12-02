import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, MessageSquareQuote, ShieldCheck } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { EmptyState } from "../../shared/components/EmptyState";
import { RatingBreakdown } from "../../shared/components/RatingBreakdown";
import { StarRating } from "../../shared/components/StarRating";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatDate, formatNumber } from "../../shared/utils/format";

type ReviewFilter = "all" | "below5" | "threeOrBelow" | "five";
type ReviewSort = "newest" | "lowest" | "highest";

export const DoctorReviewsPage: React.FC = () => {
  const { currentDoctor, state, getDoctorStats } = useAppStore();
  const { lang, t } = useT();

  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [sortBy, setSortBy] = useState<ReviewSort>("newest");

  const allDoctorReviews = useMemo(() => {
    if (!currentDoctor) return [];
    return state.ratings.filter((r) => r.doctorId === currentDoctor.id);
  }, [currentDoctor, state.ratings]);

  const below5Count = useMemo(
    () => allDoctorReviews.filter((r) => r.stars < 5).length,
    [allDoctorReviews]
  );

  const visibleReviews = useMemo(() => {
    const filtered = allDoctorReviews.filter((r) => {
      if (filter === "below5") return r.stars < 5;
      if (filter === "threeOrBelow") return r.stars <= 3;
      if (filter === "five") return r.stars === 5;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "lowest") return a.stars - b.stars;
      if (sortBy === "highest") return b.stars - a.stars;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allDoctorReviews, filter, sortBy]);

  if (!currentDoctor) return null;

  const stats = getDoctorStats(currentDoctor.id);

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("nav.reviews")}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("ratings.reviewsSubtitle")}</p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <DoctorStats
            doctorId={currentDoctor.id}
            experienceYears={currentDoctor.experienceYears}
            size="lg"
          />
          <StarRating rating={stats.ratingAvg} count={stats.ratingCount} size="lg" />
        </div>

        <RatingBreakdown reviews={allDoctorReviews} />

        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>{t("ratings.readOnlyNote")}</span>
        </p>
      </Card>

      {/* Filter Chips & Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `${t("ratings.filterAll")} (${formatNumber(allDoctorReviews.length, lang)})` },
              {
                key: "below5",
                label: t("ratings.filterBelow5", { count: formatNumber(below5Count, lang) }),
              },
              { key: "threeOrBelow", label: t("ratings.filter3OrBelow") },
              { key: "five", label: t("ratings.filter5Stars") },
            ] as const
          ).map((chip) => {
            const active = filter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setFilter(chip.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-700 text-white border-indigo-700"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="reviews-sort" className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {t("ratings.sortLabel")}:
          </label>
          <select
            id="reviews-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ReviewSort)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
          >
            <option value="newest">{t("ratings.sortNewest")}</option>
            <option value="lowest">{t("ratings.sortLowest")}</option>
            <option value="highest">{t("ratings.sortHighest")}</option>
          </select>
        </div>
      </div>

      {/* Reviews List / Table */}
      {visibleReviews.length === 0 ? (
        <EmptyState icon={<MessageSquareQuote className="w-5 h-5" />} title={t("ratings.noMatchingReviews")} />
      ) : (
        <>
          {/* Desktop Table */}
          <Card padding="none" className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                    <th className="py-3 px-4">{t("ratings.colPatient")}</th>
                    <th className="py-3 px-4">{t("ratings.colRating")}</th>
                    <th className="py-3 px-4">{t("ratings.colTags")}</th>
                    <th className="py-3 px-4">{t("ratings.colComment")}</th>
                    <th className="py-3 px-4">{t("ratings.colApptDate")}</th>
                    <th className="py-3 px-4">{t("ratings.colRatedDate")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleReviews.map((rev) => {
                    const reviewer = state.patients.find((p) => p.id === rev.patientId);
                    const appt = state.appointments.find((a) => a.id === rev.appointmentId);
                    const fullName = reviewer
                      ? lang === "bn"
                        ? reviewer.nameBn
                        : reviewer.name
                      : t("app.rolePatient");
                    const isBelow5 = rev.stars < 5;

                    return (
                      <tr
                        key={rev.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 align-top"
                      >
                        <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                          {reviewer ? (
                            <Link
                              to={`/doctor/patients/${reviewer.id}`}
                              className="text-indigo-700 dark:text-indigo-400 hover:underline"
                            >
                              {fullName}
                            </Link>
                          ) : (
                            <span className="text-slate-800 dark:text-slate-200">{fullName}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                              <StarRating rating={rev.stars} size="sm" />
                              <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                                {formatNumber(rev.stars, lang)}
                              </span>
                            </div>
                            {isBelow5 && (
                              <Badge tone="warning" icon={<AlertTriangle className="w-3 h-3" />}>
                                {t("ratings.below5Badge")}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          {rev.tags && rev.tags.length > 0 ? (
                            <div className="flex flex-wrap gap-1 max-w-[180px]">
                              {rev.tags.map((tk) => (
                                <span
                                  key={tk}
                                  className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[11px] font-medium text-indigo-800 dark:text-indigo-300"
                                >
                                  {t(`ratings.${tk}`)}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {rev.comment || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 dark:text-slate-400 tabular-nums">
                          {appt ? formatDate(appt.slotStart, lang) : "—"}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 dark:text-slate-400 tabular-nums">
                          {formatDate(rev.createdAt, lang)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {visibleReviews.map((rev) => {
              const reviewer = state.patients.find((p) => p.id === rev.patientId);
              const appt = state.appointments.find((a) => a.id === rev.appointmentId);
              const fullName = reviewer
                ? lang === "bn"
                  ? reviewer.nameBn
                  : reviewer.name
                : t("app.rolePatient");
              const isBelow5 = rev.stars < 5;

              return (
                <Card key={rev.id} padding="sm" className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {reviewer ? (
                      <Link
                        to={`/doctor/patients/${reviewer.id}`}
                        className="text-sm font-semibold text-indigo-700 dark:text-indigo-400 hover:underline"
                      >
                        {fullName}
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{fullName}</span>
                    )}
                    {isBelow5 && (
                      <Badge tone="warning" icon={<AlertTriangle className="w-3 h-3" />}>
                        {t("ratings.below5Badge")}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <StarRating rating={rev.stars} size="sm" />
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {t("ratings.starOutOfFive", { stars: formatNumber(rev.stars, lang) })}
                    </span>
                  </div>

                  {rev.tags && rev.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {rev.tags.map((tk) => (
                        <span
                          key={tk}
                          className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[11px] font-medium text-indigo-800 dark:text-indigo-300"
                        >
                          {t(`ratings.${tk}`)}
                        </span>
                      ))}
                    </div>
                  )}

                  {rev.comment && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                  )}

                  <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 tabular-nums">
                    <span>
                      {t("ratings.colApptDate")}: {appt ? formatDate(appt.slotStart, lang) : "—"}
                    </span>
                    <span>
                      {t("ratings.colRatedDate")}: {formatDate(rev.createdAt, lang)}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
