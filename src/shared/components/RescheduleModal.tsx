import React, { useEffect, useMemo, useState } from "react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { Appointment } from "../types";
import { formatDate, formatTime } from "../utils/format";
import { Button } from "./Button";
import { Modal } from "./Modal";

interface RescheduleModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  variant?: "teal" | "indigo";
}

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toLocalTimeStr(d: Date): string {
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  appointment,
  onClose,
  variant = "teal",
}) => {
  const { state, rescheduleAppointment, showToast } = useAppStore();
  const { lang, t } = useT();

  const doctor = appointment
    ? state.doctors.find((d) => d.id === appointment.doctorId)
    : undefined;

  const upcomingSlots = useMemo(() => {
    if (!doctor) return [];
    const result: { iso: string; dateStr: string; timeStr: string; label: string }[] = [];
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
          result.push({
            iso,
            dateStr: toLocalDateStr(slotDate),
            timeStr: toLocalTimeStr(slotDate),
            label: `${formatDate(iso, lang)} · ${formatTime(iso, lang)}`,
          });
        }
      }
    }
    return result.slice(0, 6);
  }, [doctor, lang]);

  const [dateVal, setDateVal] = useState("");
  const [timeVal, setTimeVal] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!appointment) return;
    const parsed = new Date(appointment.slotStart);
    const fallback = new Date(Date.now() + 86400000);
    fallback.setHours(18, 0, 0, 0);
    const initial =
      !Number.isNaN(parsed.getTime()) && parsed.getTime() > Date.now()
        ? parsed
        : fallback;
    setDateVal(toLocalDateStr(initial));
    setTimeVal(toLocalTimeStr(initial));
    setError("");
  }, [appointment]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appointment || !dateVal || !timeVal) {
      setError(t("auth.errRequired"));
      return;
    }
    const [year, month, day] = dateVal.split("-").map(Number);
    const [hour, minute] = timeVal.split(":").map(Number);
    const combined = new Date(year, (month ?? 1) - 1, day ?? 1, hour ?? 0, minute ?? 0, 0, 0);
    if (Number.isNaN(combined.getTime())) {
      setError(t("auth.errRequired"));
      return;
    }
    rescheduleAppointment(appointment.id, combined.toISOString());
    showToast(t("patient.apptRescheduled"), "success");
    onClose();
  };

  const activeChipClass =
    variant === "indigo"
      ? "bg-indigo-700 text-white border-indigo-700 dark:bg-indigo-600 dark:border-indigo-600"
      : "bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-600";

  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      title={t("patient.reschedule")}
      maxWidth="md"
    >
      {appointment && (
        <form onSubmit={handleConfirm} className="space-y-4" noValidate>
          {doctor && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {lang === "bn" ? doctor.nameBn : doctor.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === "bn" ? doctor.specialtyBn : doctor.specialty}
              </p>
            </div>
          )}

          {upcomingSlots.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t("patient.selectSlot")}
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {upcomingSlots.map((slot) => {
                  const active = dateVal === slot.dateStr && timeVal === slot.timeStr;
                  return (
                    <button
                      key={slot.iso}
                      type="button"
                      onClick={() => {
                        setDateVal(slot.dateStr);
                        setTimeVal(slot.timeStr);
                        setError("");
                      }}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium text-left tabular-nums transition-colors cursor-pointer ${
                        active
                          ? activeChipClass
                          : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="resched-date"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t("app.date")}
              </label>
              <input
                id="resched-date"
                type="date"
                required
                value={dateVal}
                onChange={(e) => {
                  setDateVal(e.target.value);
                  setError("");
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label
                htmlFor="resched-time"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t("app.time")}
              </label>
              <input
                id="resched-time"
                type="time"
                required
                value={timeVal}
                onChange={(e) => {
                  setTimeVal(e.target.value);
                  setError("");
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <Button variant="secondary" onClick={onClose}>
              {t("app.cancel")}
            </Button>
            <Button type="submit" variant={variant}>
              {t("app.confirm")}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
