import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Lang, WeeklySlot } from "../../shared/types";

const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];

export const DoctorAvailabilityPage: React.FC = () => {
  const { currentDoctor, updateDoctorAvailability, showToast } = useAppStore();
  const { lang, t } = useT();

  const [fee, setFee] = useState(currentDoctor?.fee ?? 500);
  const [online, setOnline] = useState(currentDoctor?.online ?? true);
  const [audioOnly, setAudioOnly] = useState(currentDoctor?.audioOnly ?? true);
  const [languages, setLanguages] = useState<Lang[]>(currentDoctor?.languages ?? ["bn", "en"]);
  const [slots, setSlots] = useState<WeeklySlot[]>(currentDoctor?.availability ?? []);

  if (!currentDoctor) return null;

  const toggleLang = (l: Lang) => {
    setLanguages((prev) => {
      if (prev.includes(l)) {
        return prev.length > 1 ? prev.filter((x) => x !== l) : prev;
      }
      return [...prev, l];
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDoctorAvailability({
      doctorId: currentDoctor.id,
      fee: Math.max(100, Number(fee) || 500),
      online,
      audioOnly,
      languages,
      availability: slots,
    });
    showToast(t("doctor.availabilitySaved"), "success");
  };

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {t("doctor.availabilityTitle")}
      </h1>

      <Card>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-fee" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("doctor.feeLabel")}
              </label>
              <input
                id="doc-fee"
                type="number"
                min={100}
                value={fee}
                onChange={(e) => setFee(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                {t("doctor.languagesSpoken")}
              </span>
              <div className="flex items-center gap-3">
                {(["bn", "en"] as Lang[]).map((l) => (
                  <label key={l} className="inline-flex items-center gap-1.5 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={languages.includes(l)}
                      onChange={() => toggleLang(l)}
                      className="accent-indigo-700"
                    />
                    <span>{l === "bn" ? "বাংলা" : "English"}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm text-slate-800 dark:text-slate-200">{t("doctor.onlineToggle")}</span>
              <input
                type="checkbox"
                checked={online}
                onChange={(e) => setOnline(e.target.checked)}
                className="w-4 h-4 accent-indigo-700"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm text-slate-800 dark:text-slate-200">{t("doctor.audioToggle")}</span>
              <input
                type="checkbox"
                checked={audioOnly}
                onChange={(e) => setAudioOnly(e.target.checked)}
                className="w-4 h-4 accent-indigo-700"
              />
            </label>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("doctor.weeklySlotsTitle")}</h2>
              <Button
                variant="secondary"
                size="sm"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setSlots((prev) => [...prev, { day: 0, start: "10:00", end: "14:00" }])}
              >
                {t("app.add")}
              </Button>
            </div>
            <div className="space-y-2">
              {slots.map((slot, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <select
                    value={slot.day}
                    onChange={(e) =>
                      setSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, day: Number(e.target.value) as WeeklySlot["day"] } : s))
                      )
                    }
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    {DAYS_EN.map((d, dIdx) => (
                      <option key={d} value={dIdx}>
                        {lang === "bn" ? DAYS_BN[dIdx] : d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="time"
                    value={slot.start}
                    onChange={(e) =>
                      setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, start: e.target.value } : s)))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                  />
                  <span className="text-xs text-slate-400">–</span>
                  <input
                    type="time"
                    value={slot.end}
                    onChange={(e) =>
                      setSlots((prev) => prev.map((s, i) => (i === idx ? { ...s, end: e.target.value } : s)))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label={t("app.remove")}
                    onClick={() => setSlots((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" variant="indigo">{t("doctor.saveAvailability")}</Button>
        </form>
      </Card>
    </div>
  );
};
