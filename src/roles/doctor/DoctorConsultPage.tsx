import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Mic, MicOff, Plus, Trash2, Video, Volume2 } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { PrescriptionItem } from "../../shared/types";
import { formatDate, formatNumber } from "../../shared/utils/format";

export const DoctorConsultPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const { state, completeConsultation, showToast } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const appt = state.appointments.find((a) => a.id === appointmentId);
  const patient = appt ? state.patients.find((p) => p.id === appt.patientId) : undefined;
  const existingRx = appt?.prescriptionId
    ? state.prescriptions.find((r) => r.id === appt.prescriptionId)
    : undefined;

  const labClinics = useMemo(
    () => state.clinics.filter((c) => c.kind === "lab" || c.kind === "both"),
    [state.clinics]
  );

  const [muted, setMuted] = useState(false);
  const [notes, setNotes] = useState(appt?.notes ?? "");
  const [items, setItems] = useState<PrescriptionItem[]>(
    existingRx?.items ?? [{ medicine: "Napa 500mg", dosage: "1+0+1 after meal", days: 5 }]
  );
  const [advice, setAdvice] = useState(existingRx?.advice ?? "");
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>(existingRx?.testsOrdered ?? []);
  const [clinicId, setClinicId] = useState(labClinics[0]?.id ?? "clinic-1");
  const [error, setError] = useState("");

  if (!appt || !patient) {
    return (
      <EmptyState
        icon={<Video className="w-5 h-5" />}
        title={t("app.notFoundTitle")}
        action={
          <Link to="/doctor/appointments">
            <Button variant="indigo">{t("app.back")}</Button>
          </Link>
        }
      />
    );
  }

  const pastReports = state.testOrders.filter(
    (to) => to.patientId === patient.id && to.status === "report_ready"
  );

  const toggleTest = (id: string) => {
    setSelectedTestIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.medicine.trim() !== "");
    if (!notes.trim() || validItems.length === 0) {
      setError(t("auth.errRequired"));
      return;
    }
    setError("");
    completeConsultation({
      appointmentId: appt.id,
      notes,
      items: validItems,
      advice,
      testIds: selectedTestIds,
      clinicId,
    });
    showToast(t("doctor.consultCompletedMsg"), "success");
    navigate("/doctor/appointments");
  };

  const vis = getStatusVisual(appt.status);

  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/doctor/appointments">
            <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              {t("app.back")}
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-slate-900">{t("doctor.consultWorkspace")}</h1>
        </div>
        <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${appt.status}`)}</Badge>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left column: Patient summary + Mock Call + History */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">{t("doctor.patientSummary")}</h2>
            <div>
              <p className="text-base font-bold text-slate-900">
                {lang === "bn" ? patient.nameBn : patient.name}
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                {formatNumber(patient.age, lang)} yrs · {patient.bloodGroup} ·{" "}
                {lang === "bn" ? patient.cityBn : patient.city}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800">
              {appt.symptoms}
            </div>
          </Card>

          {/* Mock Call Panel */}
          <Card className="bg-slate-950 text-white border-slate-800 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                {appt.mode === "video" ? <Video className="w-4 h-4 text-indigo-400" /> : <Volume2 className="w-4 h-4 text-indigo-400" />}
                {appt.mode === "video" ? t("patient.modeVideo") : t("patient.modeAudio")}
              </span>
              <span className="text-emerald-400">{t("patient.callQualityGood")}</span>
            </div>
            <div className="py-8 text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-indigo-700 text-white font-bold text-lg flex items-center justify-center mx-auto">
                {(lang === "bn" ? patient.nameBn : patient.name).slice(0, 1)}
              </div>
              <p className="text-xs text-slate-400">{t("patient.videoPreviewLabel")}</p>
            </div>
            <div className="flex justify-center">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setMuted((v) => !v)}
                icon={muted ? <MicOff className="w-4 h-4 text-red-600" /> : <Mic className="w-4 h-4" />}
              >
                {muted ? t("patient.unmuteMic") : t("patient.muteMic")}
              </Button>
            </div>
          </Card>

          {/* Past Lab Reports */}
          {pastReports.length > 0 && (
            <Card className="space-y-2.5">
              <h2 className="text-sm font-semibold text-slate-900">{t("doctor.labReports")}</h2>
              {pastReports.map((rep) => {
                const test = state.testCatalog.find((tc) => tc.id === rep.testId);
                return (
                  <div key={rep.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p className="font-semibold text-slate-900">
                      {test ? (lang === "bn" ? test.nameBn : test.name) : rep.testId} · {formatDate(rep.createdAt, lang)}
                    </p>
                    <p className="text-slate-600">{rep.reportSummary}</p>
                  </div>
                );
              })}
            </Card>
          )}
        </div>

        {/* Right column: Notes, Prescription Builder, Test Ordering */}
        <div className="lg:col-span-7">
          <Card>
            <form onSubmit={handleComplete} className="space-y-5" noValidate>
              <div>
                <label htmlFor="consult-notes" className="block text-sm font-semibold text-slate-900 mb-1.5">
                  {t("doctor.clinicalNotes")}
                </label>
                <textarea
                  id="consult-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("doctor.notesPlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-700"
                />
              </div>

              {/* Prescription Builder */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">{t("doctor.prescriptionBuilder")}</h2>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Plus className="w-3.5 h-3.5" />}
                    onClick={() => setItems((prev) => [...prev, { medicine: "", dosage: "1+0+1", days: 7 }])}
                  >
                    {t("doctor.addRow")}
                  </Button>
                </div>

                <div className="space-y-2">
                  {items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        list="rx-med-suggestions"
                        value={item.medicine}
                        onChange={(e) =>
                          setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, medicine: e.target.value } : r)))
                        }
                        placeholder={t("doctor.medicineName")}
                        className="col-span-5 px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={item.dosage}
                        onChange={(e) =>
                          setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, dosage: e.target.value } : r)))
                        }
                        placeholder={t("doctor.dosageLabel")}
                        className="col-span-4 px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="number"
                        min={1}
                        value={item.days}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, days: Math.max(1, Number(e.target.value)) } : r))
                          )
                        }
                        aria-label={t("doctor.daysLabel")}
                        className="col-span-2 px-2 py-2 rounded-lg border border-slate-300 text-xs tabular-nums"
                      />
                      <button
                        type="button"
                        aria-label={t("app.remove")}
                        disabled={items.length <= 1}
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-1 p-1.5 text-red-600 hover:bg-red-50 rounded disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <datalist id="rx-med-suggestions">
                    {state.medicines.map((m) => (
                      <option key={m.id} value={`${m.brand} ${m.strength} (${m.generic})`} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label htmlFor="consult-advice" className="block text-sm font-semibold text-slate-900 mb-1.5">
                  {t("doctor.adviceLabel")}
                </label>
                <input
                  id="consult-advice"
                  type="text"
                  value={advice}
                  onChange={(e) => setAdvice(e.target.value)}
                  placeholder={t("doctor.advicePlaceholder")}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              {/* Order Diagnostic Tests */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-900">{t("doctor.orderLabsLabel")}</label>
                  <select
                    value={clinicId}
                    onChange={(e) => setClinicId(e.target.value)}
                    aria-label={t("doctor.selectClinicForLab")}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {labClinics.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "bn" ? c.nameBn : c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1">
                  {state.testCatalog.map((tc) => {
                    const checked = selectedTestIds.includes(tc.id);
                    return (
                      <label
                        key={tc.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer ${
                          checked ? "bg-indigo-50 border-indigo-600 text-indigo-950" : "bg-white border-slate-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTest(tc.id)}
                          className="accent-indigo-700"
                        />
                        <span className="truncate">{lang === "bn" ? tc.nameBn : tc.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {error && <p className="text-xs text-red-600">{error}</p>}

              <Button type="submit" variant="indigo" size="lg" className="w-full">
                {t("doctor.completeAndSave")}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};
