import React from "react";
import { Users } from "lucide-react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { formatNumber } from "../utils/format";
import { StarRating } from "./StarRating";

interface DoctorStatsProps {
  doctorId: string;
  experienceYears?: number;
  size?: "sm" | "lg";
  className?: string;
}

export const DoctorStats: React.FC<DoctorStatsProps> = ({
  doctorId,
  experienceYears,
  size = "sm",
  className = "",
}) => {
  const { getDoctorStats } = useAppStore();
  const { lang, t } = useT();
  const { ratingAvg, ratingCount, patientsTreated } = getDoctorStats(doctorId);

  const textSize = size === "lg" ? "text-sm" : "text-xs";

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${textSize} text-slate-600 dark:text-slate-300 ${className}`}>
      <StarRating rating={ratingAvg} count={ratingCount} size={size === "lg" ? "md" : "sm"} />
      <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 tabular-nums">
        <Users className={size === "lg" ? "w-4 h-4 text-teal-600 dark:text-teal-400" : "w-3.5 h-3.5 text-teal-600 dark:text-teal-400"} />
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {formatNumber(patientsTreated, lang)}
        </span>
        <span>{t("ratings.patientsTreated")}</span>
      </span>
      {experienceYears !== undefined && (
        <span className="text-slate-500 dark:text-slate-400">
          {t("patient.experienceYears", { years: formatNumber(experienceYears, lang) })}
        </span>
      )}
    </div>
  );
};
