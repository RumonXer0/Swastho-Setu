import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Star, Video, Volume2 } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatCurrency, formatDate, formatNumber, formatTime } from "../../shared/utils/format";

export const DoctorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, currentPatient, prefs, bookAppointment, showToast } = useAppStore();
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
              <h1 className="text-xl font-bold text-slate-900">
                {lang === "bn" ? doctor.nameBn : doctor.name}
              </h1>
              <p className="text-sm font-medium text-teal-800">
                {lang === "bn" ? doctor.specialtyBn : doctor.specialty}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">{doctor.degrees}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1.5">
                <span>{lang === "bn" ? doctor.cityBn : doctor.city}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t("patient.experienceYears", { years: doctor.experienceYears })}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {formatNumber(doctor.rating, lang)}
                </span>
              </div>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-500">{t("patient.consultFee")}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(doctor.fee, lang)}</p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed pt-3 border-t border-slate-100">
          {lang === "bn" ? doctor.bioBn : doctor.bio}
        </p>
      </Card>

      <Card>
        <form onSubmit={handleBook} className="space-y-5" noValidate>
          {/* Slot Picker */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">{t("patient.selectSlot")}</label>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
              {upcomingSlots.map((slot) => {
                const active = effectiveSlot === slot.iso;
                return (
                  <button
                    key={slot.iso}
                    type="button"
                    onClick={() => setSelectedSlot(slot.iso)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left tabular-nums cursor-pointer ${
                      active ? "bg-teal-700 text-white border-teal-700" : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50"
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
            <label className="block text-sm font-semibold text-slate-900 mb-2">{t("patient.consultMode")}</label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode("video")}
                className={`flex items-center gap-2.5 p-3 rounded-lg border text-left text-xs font-medium cursor-pointer ${
                  mode === "video" ? "bg-teal-50 border-teal-700 text-teal-900" : "bg-white border-slate-200 text-slate-700"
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
                  mode === "audio" ? "bg-teal-50 border-teal-700 text-teal-900" : "bg-white border-slate-200 text-slate-700"
                }`}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>{t("patient.modeAudio")}</span>
              </button>
            </div>
          </div>

          {/* Family member selector */}
          <div>
            <label htmlFor="book-for" className="block text-sm font-semibold text-slate-900 mb-1.5">
              {t("patient.patientFor")}
            </label>
            <select
              id="book-for"
              value={familyMemberId}
              onChange={(e) => setFamilyMemberId(e.target.value)}
              className="w-full sm:w-72 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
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
            <label htmlFor="book-symptoms" className="block text-sm font-semibold text-slate-900 mb-1.5">
              {t("patient.symptomsLabel")}
            </label>
            <textarea
              id="book-symptoms"
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={t("patient.symptomsPlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            {symptomError && <p className="text-xs text-red-600 mt-1">{symptomError}</p>}
          </div>

          <Button type="submit" variant="teal" size="lg" className="w-full sm:w-auto">
            {t("patient.confirmBooking")}
          </Button>
        </form>
      </Card>
    </div>
  );
};
