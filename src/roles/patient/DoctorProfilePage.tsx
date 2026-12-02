import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Video, Volume2 } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { EmptyState } from "../../shared/components/EmptyState";
import { RatingBreakdown } from "../../shared/components/RatingBreakdown";
import { StarRating } from "../../shared/components/StarRating";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency, formatDate, formatTime } from "../../shared/utils/format";

export const DoctorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, currentPatient, prefs, bookAppointment, getDoctorStats, showToast } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const doctor = state.doctors.find((d) => d.id === id);

  const upcomingSlots = useMemo(() => {
    if (!doctor) return [];
    const result: { iso: string; label: string }[] = [];
    const now = new Date();
    for (let offset = 0; offset < 7; offset++) {
      const date = new Date(now);
      date.setDate(now.getDate() + offset);
      const dayOfWeek = date.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
      const matching = doctor.availability.filter((s) => s.day === dayOfWeek);
      for (const slot of matching) {
        const [sh, sm] = slot.start.split(":").map(Number);
        const slotDate = new Date(date);
        slotDate.setHours(sh, sm, 0, 0);
        if (slotDate.getTime() > now.getTime()) {
          const iso = slotDate.toISOString();
          result.push({ iso, label: `${formatDate(iso, lang)} · ${formatTime(iso, lang)}` });
        }
      }
    }
    if (result.length === 0) {
      const fallback = new Date(now.getTime() + 86400000);
      fallback.setHours(17, 0, 0, 0);
      const iso = fallback.toISOString();
      result.push({ iso, label: `${formatDate(iso, lang)} · ${formatTime(iso, lang)}` });
    }
    return result;
  }, [doctor, lang]);

  const docReviews = useMemo(() => {
    if (!doctor) return [];
    return state.ratings
      .filter((r) => r.doctorId === doctor.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [doctor, state.ratings]);

  const [selectedSlot, setSelectedSlot] = useState(upcomingSlots[0]?.iso ?? "");
  const [mode, setMode] = useState<"video" | "audio">(prefs.lowBandwidth ? "audio" : "video");
  const [familyMemberId, setFamilyMemberId] = useState<string>("");
  const [symptoms, setSymptoms] = useState("");
  const [symptomError, setSymptomError] = useState("");

  if (!doctor || !currentPatient) {
    return (
      <EmptyState
        icon={<ShieldCheck className="w-5 h-5" />}
        title={t("app.notFoundTitle")}
        action={
          <Link to="/patient/doctors">
            <Button variant="teal">{t("app.back")}</Button>
          </Link>
        }
      />
    );
  }

  const stats = getDoctorStats(doctor.id);
  const effectiveSlot = selectedSlot || upcomingSlots[0]?.iso;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setSymptomError(t("auth.errRequired"));
      return;
    }
    setSymptomError("");
    bookAppointment({
      patientId: currentPatient.id,
      familyMemberId: familyMemberId || undefined,
      doctorId: doctor.id,
      mode,
      slotStart: effectiveSlot,
      symptoms,
    });
    showToast(t("patient.bookingSuccess"), "success");
    navigate("/patient/appointments");
  };

  return (
    <div className="max-w-4xl space-y-5">
      <Link to="/patient/doctors" className="inline-block">
        <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
          {t("app.back")}
        </Button>
      </Link>

      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl text-white font-bold text-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: doctor.avatarColor }}
            >
              {(lang === "bn" ? doctor.nameBn : doctor.name).slice(0, 1)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {lang === "bn" ? doctor.nameBn : doctor.name}
              </h1>
              <p className="text-sm font-medium text-teal-800 dark:text-teal-400">
                {lang === "bn" ? doctor.specialtyBn : doctor.specialty}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {doctor.degrees} · {lang === "bn" ? doctor.cityBn : doctor.city} · {doctor.regNo}
              </p>
              <div className="mt-2">
                <DoctorStats doctorId={doctor.id} experienceYears={doctor.experienceYears} size="lg" />
              </div>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("patient.consultFee")}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {formatCurrency(doctor.fee, lang)}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-100 dark:border-slate-800">
          {lang === "bn" ? doctor.bioBn : doctor.bio}
        </p>
      </Card>

      <Card>
        <form onSubmit={handleBook} className="space-y-5" noValidate>
          {/* Slot Picker */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              {t("patient.selectSlot")}
            </label>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
              {upcomingSlots.map((slot) => {
                const active = effectiveSlot === slot.iso;
                return (
                  <button
                    key={slot.iso}
                    type="button"
                    onClick={() => setSelectedSlot(slot.iso)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left tabular-nums cursor-pointer ${
                      active
                        ? "bg-teal-700 text-white border-teal-700"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode choice */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              {t("patient.consultMode")}
            </label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode("video")}
                className={`flex items-center gap-2.5 p-3 rounded-lg border text-left text-xs font-medium cursor-pointer ${
                  mode === "video"
                    ? "bg-teal-50 dark:bg-teal-950/60 border-teal-700 dark:border-teal-500 text-teal-900 dark:text-teal-200"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                <Video className="w-4 h-4 shrink-0" />
                <span>{t("patient.modeVideo")}</span>
              </button>
              <button
                type="button"
                disabled={!doctor.audioOnly}
                onClick={() => setMode("audio")}
                className={`flex items-center gap-2.5 p-3 rounded-lg border text-left text-xs font-medium cursor-pointer disabled:opacity-50 ${
                  mode === "audio"
                    ? "bg-teal-50 dark:bg-teal-950/60 border-teal-700 dark:border-teal-500 text-teal-900 dark:text-teal-200"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>{t("patient.modeAudio")}</span>
              </button>
            </div>
          </div>

          {/* Family member selector */}
          <div>
            <label htmlFor="book-for" className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
              {t("patient.patientFor")}
            </label>
            <select
              id="book-for"
              value={familyMemberId}
              onChange={(e) => setFamilyMemberId(e.target.value)}
              className="w-full sm:w-72 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              <option value="">
                {t("patient.myself")} ({lang === "bn" ? currentPatient.nameBn : currentPatient.name})
              </option>
              {currentPatient.familyMembers.map((fm) => (
                <option key={fm.id} value={fm.id}>
                  {lang === "bn" ? fm.nameBn : fm.name} ({lang === "bn" ? fm.relationBn : fm.relation})
                </option>
              ))}
            </select>
          </div>

          {/* Symptom note */}
          <div>
            <label htmlFor="book-symptoms" className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
              {t("patient.symptomsLabel")}
            </label>
            <textarea
              id="book-symptoms"
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={t("patient.symptomsPlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            {symptomError && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{symptomError}</p>}
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
            <DoctorStats doctorId={doctor.id} />
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {t("patient.consultFee")}: {formatCurrency(doctor.fee, lang)}
            </span>
          </div>

          <Button type="submit" variant="teal" size="lg" className="w-full sm:w-auto">
            {t("patient.confirmBooking")}
          </Button>
        </form>
      </Card>

      {/* Patient Reviews & Breakdown */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t("ratings.reviews")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t("ratings.ratingSummary")}</p>
          </div>
          <StarRating rating={stats.ratingAvg} count={stats.ratingCount} size="lg" />
        </div>

        <RatingBreakdown reviews={docReviews} />

        {docReviews.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 pt-2">{t("ratings.noReviews")}</p>
        ) : (
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            {docReviews.map((rev) => {
              const reviewer = state.patients.find((p) => p.id === rev.patientId);
              const authorLabel = reviewer
                ? (lang === "bn" ? reviewer.nameBn : reviewer.name).split(" ")[0]
                : t("app.rolePatient");

              return (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StarRating rating={rev.stars} size="sm" />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {authorLabel}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDate(rev.createdAt, lang)}
                    </span>
                  </div>

                  {rev.tags && rev.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {rev.tags.map((tagKey) => (
                        <span
                          key={tagKey}
                          className="px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-medium text-teal-800 dark:text-teal-300"
                        >
                          {t(`ratings.${tagKey}`)}
                        </span>
                      ))}
                    </div>
                  )}

                  {rev.comment && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
