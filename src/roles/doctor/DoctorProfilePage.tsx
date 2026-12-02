import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency } from "../../shared/utils/format";

export const DoctorProfilePage: React.FC = () => {
  const { currentDoctor } = useAppStore();
  const { lang, t } = useT();

  if (!currentDoctor) return null;

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {t("doctor.profileTitle")}
      </h1>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-2xl text-white text-2xl font-bold flex items-center justify-center shrink-0"
              style={{ backgroundColor: currentDoctor.avatarColor }}
            >
              {(lang === "bn" ? currentDoctor.nameBn : currentDoctor.name).slice(0, 1)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {lang === "bn" ? currentDoctor.nameBn : currentDoctor.name}
              </h2>
              <p className="text-sm font-medium text-indigo-800 dark:text-indigo-400">
                {lang === "bn" ? currentDoctor.specialtyBn : currentDoctor.specialty}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {currentDoctor.degrees} · {currentDoctor.regNo}
              </p>
              <div className="mt-2">
                <DoctorStats
                  doctorId={currentDoctor.id}
                  experienceYears={currentDoctor.experienceYears}
                  size="lg"
                />
              </div>
            </div>
          </div>
          <Badge tone="success" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
            {t("doctor.verifiedBadge")}
          </Badge>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400">{t("patient.consultFee")}</p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {formatCurrency(currentDoctor.fee, lang)}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400">{t("app.city")}</p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {lang === "bn" ? currentDoctor.cityBn : currentDoctor.city}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
            <p className="text-slate-500 dark:text-slate-400">{t("ratings.ratingSummary")}</p>
            <Link to="/doctor/reviews" className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline mt-1">
              {t("nav.reviews")}
            </Link>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t("doctor.bioLabel")}</p>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {lang === "bn" ? currentDoctor.bioBn : currentDoctor.bio}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3">{t("doctor.verificationStatus")}</p>
        </div>
      </Card>
    </div>
  );
};
