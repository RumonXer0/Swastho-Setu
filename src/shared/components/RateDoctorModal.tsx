import React, { useEffect, useState } from "react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { Appointment } from "../types";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { StarInput } from "./StarInput";

interface RateDoctorModalProps {
  open: boolean;
  onClose: () => void;
  appointment: Appointment | null;
}

const TAG_KEYS = [
  "tagListened",
  "tagClear",
  "tagOnTime",
  "tagHelpful",
  "tagMoreTime",
] as const;

export const RateDoctorModal: React.FC<RateDoctorModalProps> = ({ open, onClose, appointment }) => {
  const { state, rateAppointment, showToast } = useAppStore();
  const { lang, t } = useT();

  const existing = appointment
    ? state.ratings.find((r) => r.appointmentId === appointment.id)
    : undefined;
  const doctor = appointment
    ? state.doctors.find((d) => d.id === appointment.doctorId)
    : undefined;

  const [stars, setStars] = useState<number>(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !appointment) return;
    if (existing) {
      setStars(existing.stars);
      setTags(existing.tags ?? []);
      setComment(existing.comment ?? "");
    } else {
      setStars(0);
      setTags([]);
      setComment("");
    }
    setError("");
  }, [open, appointment, existing]);

  if (!appointment || !doctor) return null;

  const toggleTag = (tagKey: string) => {
    setTags((prev) => (prev.includes(tagKey) ? prev.filter((k) => k !== tagKey) : [...prev, tagKey]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stars < 0.5) {
      setError(t("ratings.ratingRequired"));
      return;
    }
    rateAppointment({
      appointmentId: appointment.id,
      stars,
      tags,
      comment,
    });
    showToast(t("ratings.ratingSaved"), "success");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existing ? t("ratings.editRating") : t("ratings.rateDoctor")}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === "bn" ? doctor.nameBn : doctor.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === "bn" ? doctor.specialtyBn : doctor.specialty}
          </p>
        </div>

        <div>
          <StarInput value={stars} onChange={(v) => { setStars(v); setError(""); }} label={t("ratings.rateDoctor")} />
          {error && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
            {t("ratings.quickTagsLabel")}
          </p>
          <div className="flex flex-wrap gap-2">
            {TAG_KEYS.map((key) => {
              const selected = tags.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleTag(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    selected
                      ? "bg-teal-700 text-white border-teal-700"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}
                >
                  {t(`ratings.${key}`)}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="rating-comment" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {t("ratings.commentLabel")}
            </label>
            <span className="text-[11px] text-slate-400 tabular-nums">{comment.length}/300</span>
          </div>
          <textarea
            id="rating-comment"
            rows={3}
            maxLength={300}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("ratings.commentPlaceholder")}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <Button variant="secondary" onClick={onClose}>
            {t("app.cancel")}
          </Button>
          <Button type="submit" variant="teal">
            {existing ? t("ratings.updateRating") : t("ratings.submitRating")}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
