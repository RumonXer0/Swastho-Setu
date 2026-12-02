import React from "react";
import { ShieldCheck, Star } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Card } from "../../shared/components/Card";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency, formatNumber } from "../../shared/utils/format";

export const DoctorProfilePage: React.FC = () => {
  const { currentDoctor } = useAppStore();
  const { lang, t } = useT();

  if (!currentDoctor) return null;

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t("doctor.profileTitle")}</h1>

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
              <h2 className="text-xl font-bold text-slate-900">
                {lang === "bn" ? currentDoctor.nameBn : currentDoctor.name}
              </h2>
              <p className="text-sm font-medium text-indigo-800">
                {lang === "bn" ? currentDoctor.specialtyBn : currentDoctor.specialty}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">{currentDoctor.degrees}</p>
            </div>
          </div>
          <Badge tone="success" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
            {t("doctor.verifiedBadge")}
          </Badge>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500">{t("patient.consultFee")}</p>
            <p className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
              {formatCurrency(currentDoctor.fee, lang)}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500">{t("app.city")}</p>
            <p className="text-base font-bold text-slate-900 mt-0.5">
              {lang === "bn" ? currentDoctor.cityBn : currentDoctor.city}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-slate-500">Rating</p>
            <p className="text-base font-bold text-slate-900 tabular-nums mt-0.5 inline-flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              {formatNumber(currentDoctor.rating, lang)}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-1">{t("doctor.bioLabel")}</p>
          <p className="text-sm text-slate-700 leading-relaxed">
            {lang === "bn" ? currentDoctor.bioBn : currentDoctor.bio}
          </p>
          <p className="text-[11px] text-slate-500 mt-3">{t("doctor.verificationStatus")}</p>
        </div>
      </Card>
    </div>
  );
};
