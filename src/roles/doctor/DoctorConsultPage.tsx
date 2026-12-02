import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  History,
  Mic,
  MicOff,
  Plus,
  Stethoscope,
  Trash2,
  Video,
  Volume2,
  X,
} from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { PrescriptionDocument } from "../../shared/components/PrescriptionDocument";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Prescription, PrescriptionItem } from "../../shared/types";
import { formatConditionTag, PRESET_CONDITION_TAGS } from "../../shared/utils/conditionTags";
import { formatDate, formatNumber } from "../../shared/utils/format";

export const DoctorConsultPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const { state, completeConsultation, showToast } = useAppStore();
  const { lang, t } = useT();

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
  const [items, setItems] = useState<PrescriptionItem[]>(
    existingRx?.items ?? [{ medicine: "Napa 500mg", dosage: "1+0+1 after meal", days: 5 }]
  );
  const [advice, setAdvice] = useState(existingRx?.advice ?? "");
  const [followUpDate, setFollowUpDate] = useState(existingRx?.followUpDate ?? "");
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>(existingRx?.testsOrdered ?? []);
  const [clinicId, setClinicId] = useState(labClinics[0]?.id ?? "clinic-1");

  // Section 8.5.5A: Clinical notes fields
  const [diagnosis, setDiagnosis] = useState(existingRx?.diagnosis ?? "");
  const [clinicalNotes, setClinicalNotes] = useState(existingRx?.clinicalNotes ?? appt?.notes ?? "");
  const [followUpPlan, setFollowUpPlan] = useState(existingRx?.followUpPlan ?? "");
  const [conditionTags, setConditionTags] = useState<string[]>(existingRx?.conditionTags ?? []);
  const [customTagInput, setCustomTagInput] = useState("");
  const [includeNotesInPatientCopy, setIncludeNotesInPatientCopy] = useState(
    existingRx?.includeNotesInPatientCopy ?? false
  );

  const [error, setError] = useState("");
  const [savedRx, setSavedRx] = useState<Prescription | null>(null);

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

  const familyMember = appt.familyMemberId
    ? patient.familyMembers.find((f) => f.id === appt.familyMemberId)
    : undefined;

  const pastReports = state.testOrders.filter(
    (to) => to.patientId === patient.id && to.status === "report_ready"
  );

  const toggleTest = (id: string) => {
    setSelectedTestIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleConditionTag = (tagKey: string) => {
    setConditionTags((prev) =>
      prev.some((x) => x.toLowerCase() === tagKey.toLowerCase())
        ? prev.filter((x) => x.toLowerCase() !== tagKey.toLowerCase())
        : [...prev, tagKey]
    );
  };

  const handleAddCustomTag = () => {
    const clean = customTagInput.trim();
    if (!clean) return;
    if (!conditionTags.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      setConditionTags((prev) => [...prev, clean]);
    }
    setCustomTagInput("");
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.medicine.trim() !== "");
    if (!diagnosis.trim() || validItems.length === 0) {
      setError(t("doctor.errDiagnosisAndRx"));
      return;
    }
    setError("");
    const rx = completeConsultation({
      appointmentId: appt.id,
      notes: clinicalNotes.trim() || diagnosis.trim(),
      diagnosis: diagnosis.trim(),
      clinicalNotes: clinicalNotes.trim().slice(0, 2000),
      followUpPlan: followUpPlan.trim() || undefined,
      conditionTags,
      includeNotesInPatientCopy,
      items: validItems,
      advice,
      testIds: selectedTestIds,
      clinicId,
      followUpDate: followUpDate || undefined,
    });
    showToast(t("doctor.consultCompletedMsg"), "success");
    if (rx) {
      setSavedRx(rx);
    }
  };

  const vis = getStatusVisual(appt.status);

  if (savedRx) {
    return (
      <div className="max-w-4xl space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
          <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t("rx.savedBanner")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/doctor/prescriptions/${savedRx.id}`}>
              <Button variant="indigo" size="sm" icon={<FileText className="w-4 h-4" />}>
                {t("rx.previewBtn")}
              </Button>
            </Link>
            <Link to={`/doctor/patients/${patient.id}`}>
              <Button variant="secondary" size="sm" icon={<History className="w-4 h-4" />}>
                {t("doctor.openHistory")}
              </Button>
            </Link>
            <Link to="/doctor/appointments">
              <Button variant="secondary" size="sm">
                {t("doctor.queueTitle")}
              </Button>
            </Link>
          </div>
        </div>

        <PrescriptionDocument prescription={savedRx} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/doctor/appointments">
            <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              {t("app.back")}
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("doctor.consultWorkspace")}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/doctor/patients/${patient.id}`}>
            <Button variant="secondary" size="sm" icon={<History className="w-4 h-4" />}>
              {t("doctor.openHistory")}
            </Button>
          </Link>
          {existingRx && (
            <Link to={`/doctor/prescriptions/${existingRx.id}`}>
              <Button variant="secondary" size="sm" icon={<FileText className="w-4 h-4" />}>
                {t("rx.viewBtn")}
              </Button>
            </Link>
          )}
          <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${appt.status}`)}</Badge>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left column: Patient summary + Mock Call + Past Reports */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("doctor.patientSummary")}</h2>
              <Link
                to={`/doctor/patients/${patient.id}`}
                className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline"
              >
                {t("doctor.openHistory")} →
              </Link>
            </div>
            <div>
              <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                {familyMember
                  ? `${lang === "bn" ? familyMember.nameBn : familyMember.name} (${lang === "bn" ? familyMember.relationBn : familyMember.relation})`
                  : lang === "bn"
                    ? patient.nameBn
                    : patient.name}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {formatNumber(familyMember ? familyMember.age : patient.age, lang)}{" "}
                {lang === "bn" ? "বছর" : "yrs"} · {patient.bloodGroup} ·{" "}
                {lang === "bn" ? patient.cityBn : patient.city}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200">
              {appt.symptoms}
            </div>
          </Card>

          {/* Mock Call Panel */}
          <Card className="!bg-slate-950 text-white !border-slate-800 space-y-4">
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
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("doctor.labReports")}</h2>
              {pastReports.map((rep) => {
                const test = state.testCatalog.find((tc) => tc.id === rep.testId);
                return (
                  <div key={rep.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {test ? (lang === "bn" ? test.nameBn : test.name) : rep.testId} · {formatDate(rep.createdAt, lang)}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">{rep.reportSummary}</p>
                  </div>
                );
              })}
            </Card>
          )}
        </div>

        {/* Right column: Prescription Builder, Clinical Notes (future ref), Test Ordering */}
        <div className="lg:col-span-7">
          <Card>
            <form onSubmit={handleComplete} className="space-y-6" noValidate>
              {/* Prescription Builder */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("doctor.prescriptionBuilder")}</h2>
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
                        className="col-span-5 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                      />
                      <input
                        type="text"
                        value={item.dosage}
                        onChange={(e) =>
                          setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, dosage: e.target.value } : r)))
                        }
                        placeholder={t("doctor.dosageLabel")}
                        className="col-span-4 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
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
                        className="col-span-2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                      />
                      <button
                        type="button"
                        aria-label={t("app.remove")}
                        disabled={items.length <= 1}
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-1 p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded disabled:opacity-30 cursor-pointer"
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

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="consult-advice" className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    {t("doctor.adviceLabel")}
                  </label>
                  <input
                    id="consult-advice"
                    type="text"
                    value={advice}
                    onChange={(e) => setAdvice(e.target.value)}
                    placeholder={t("doctor.advicePlaceholder")}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label htmlFor="consult-followup" className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                    {t("rx.followUp")}
                  </label>
                  <input
                    id="consult-followup"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                  />
                </div>
              </div>

              {/* Section 8.5.5A: Clinical notes (for future reference) */}
              <div className="space-y-4 p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-900">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-indigo-700 dark:text-indigo-400 shrink-0" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t("doctor.clinicalNotesSectionTitle")}
                  </h2>
                </div>

                <div>
                  <label htmlFor="consult-diagnosis" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {t("doctor.diagnosisLabel")} <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    id="consult-diagnosis"
                    type="text"
                    required
                    value={diagnosis}
                    onChange={(e) => {
                      setDiagnosis(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder={t("doctor.diagnosisPlaceholder")}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-700"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="consult-notes" className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {t("doctor.thoughtsNotesLabel")}
                    </label>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatNumber(clinicalNotes.length, lang)}/{formatNumber(2000, lang)}
                    </span>
                  </div>
                  <textarea
                    id="consult-notes"
                    rows={4}
                    maxLength={2000}
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder={t("doctor.thoughtsNotesPlaceholder")}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-700"
                  />
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {t("doctor.clinicalNotesHint")}
                  </p>
                </div>

                <div>
                  <label htmlFor="consult-followup-plan" className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {t("doctor.followUpPlanLabel")}
                  </label>
                  <input
                    id="consult-followup-plan"
                    type="text"
                    value={followUpPlan}
                    onChange={(e) => setFollowUpPlan(e.target.value)}
                    placeholder={t("doctor.followUpPlanPlaceholder")}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-700"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {t("doctor.conditionTagsLabel")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_CONDITION_TAGS.map((tag) => {
                      const active = conditionTags.some((x) => x.toLowerCase() === tag.key.toLowerCase());
                      return (
                        <button
                          key={tag.key}
                          type="button"
                          onClick={() => toggleConditionTag(tag.key)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? "bg-indigo-700 text-white border-indigo-700"
                              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          {lang === "bn" ? tag.bn : tag.en}
                        </button>
                      );
                    })}
                    {conditionTags
                      .filter((c) => !PRESET_CONDITION_TAGS.some((p) => p.key.toLowerCase() === c.toLowerCase()))
                      .map((custom) => (
                        <span
                          key={custom}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-700 text-white"
                        >
                          <span>{formatConditionTag(custom, lang)}</span>
                          <button
                            type="button"
                            onClick={() => toggleConditionTag(custom)}
                            aria-label={t("app.remove")}
                            className="hover:opacity-80 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                  </div>
                  <div className="flex gap-2 max-w-xs pt-1">
                    <input
                      type="text"
                      value={customTagInput}
                      onChange={(e) => setCustomTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomTag();
                        }
                      }}
                      placeholder={t("doctor.customTagPlaceholder")}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                    />
                    <Button variant="secondary" size="sm" onClick={handleAddCustomTag}>
                      {t("doctor.addTagBtn")}
                    </Button>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={includeNotesInPatientCopy}
                    onChange={(e) => setIncludeNotesInPatientCopy(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-indigo-700"
                  />
                  <span>{t("doctor.includeNotesPatientCopy")}</span>
                </label>
              </div>

              {/* Order Diagnostic Tests */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t("doctor.orderLabsLabel")}</label>
                  <select
                    value={clinicId}
                    onChange={(e) => setClinicId(e.target.value)}
                    aria-label={t("doctor.selectClinicForLab")}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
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
                          checked
                            ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-950 dark:text-indigo-200"
                            : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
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

              {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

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
