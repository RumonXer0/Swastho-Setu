import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Edit3,
  FileText,
  FlaskConical,
  Search,
  ShieldAlert,
  Star,
  UserCheck,
  Video,
  Volume2,
  X,
} from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { SkeletonList } from "../../shared/components/Skeleton";
import { StarRating } from "../../shared/components/StarRating";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Prescription, TestOrder } from "../../shared/types";
import {
  conditionTagMatchesQuery,
  formatConditionTag,
  PRESET_CONDITION_TAGS,
} from "../../shared/utils/conditionTags";
import { formatDate, formatDateTime, formatNumber } from "../../shared/utils/format";

const NOTE_TRUNCATE_LIMIT = 220;

export const DoctorPatientDetailPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { currentDoctor, state, updatePrescriptionNotes, showToast } = useAppStore();
  const { lang, t } = useT();

  const [loading, setLoading] = useState(true);
  const [doctorFilter, setDoctorFilter] = useState<"all" | "mine">("all");
  const [memberFilter, setMemberFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [viewerReport, setViewerReport] = useState<TestOrder | null>(null);

  // Inline note editing state (only for currentDoctor's own prescriptions)
  const [editingRxId, setEditingRxId] = useState<string | null>(null);
  const [editDiagnosis, setEditDiagnosis] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editFollowUpPlan, setEditFollowUpPlan] = useState("");
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editCustomTag, setEditCustomTag] = useState("");
  const [editIncludeCopy, setEditIncludeCopy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 160);
    return () => window.clearTimeout(timer);
  }, [patientId]);

  const patient = state.patients.find((p) => p.id === patientId);

  const hasAccess = useMemo(() => {
    if (!currentDoctor || !patient) return false;
    return state.appointments.some(
      (a) => a.patientId === patient.id && a.doctorId === currentDoctor.id
    );
  }, [currentDoctor, patient, state.appointments]);

  const allPatientVisits = useMemo(() => {
    if (!patient) return [];
    return state.appointments
      .filter((a) => a.patientId === patient.id && a.status !== "cancelled")
      .sort((a, b) => new Date(b.slotStart).getTime() - new Date(a.slotStart).getTime());
  }, [patient, state.appointments]);

  const allConditionTags = useMemo(() => {
    if (!patient) return [];
    const rxs = state.prescriptions.filter((r) => r.patientId === patient.id);
    return Array.from(new Set(rxs.flatMap((r) => r.conditionTags ?? [])));
  }, [patient, state.prescriptions]);

  const filteredVisits = useMemo(() => {
    if (!currentDoctor) return [];
    const q = searchQuery.trim().toLowerCase();

    return allPatientVisits.filter((appt) => {
      if (doctorFilter === "mine" && appt.doctorId !== currentDoctor.id) {
        return false;
      }
      if (memberFilter === "self" && appt.familyMemberId) {
        return false;
      }
      if (memberFilter !== "all" && memberFilter !== "self" && appt.familyMemberId !== memberFilter) {
        return false;
      }
      if (!q) return true;

      const rx = appt.prescriptionId
        ? state.prescriptions.find((r) => r.id === appt.prescriptionId)
        : undefined;

      const textBlob = [
        appt.symptoms,
        rx?.diagnosis,
        rx?.diagnosisBn,
        rx?.clinicalNotes,
        rx?.clinicalNotesBn,
        rx?.followUpPlan,
        rx?.followUpPlanBn,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const tagsMatch = (rx?.conditionTags ?? []).some((tg) => conditionTagMatchesQuery(tg, q));
      return textBlob.includes(q) || tagsMatch;
    });
  }, [
    allPatientVisits,
    currentDoctor,
    doctorFilter,
    memberFilter,
    searchQuery,
    state.prescriptions,
  ]);

  if (!currentDoctor) return null;

  if (!patient || !hasAccess) {
    return (
      <div className="max-w-4xl">
        <EmptyState
          icon={<ShieldAlert className="w-5 h-5" />}
          title={t("doctor.noAccessTitle")}
          description={t("doctor.noAccessDesc")}
          action={
            <Link to="/doctor/patients">
              <Button variant="indigo">{t("doctor.backToHistory")}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const startEditing = (rx: Prescription) => {
    setEditingRxId(rx.id);
    setEditDiagnosis(lang === "bn" && rx.diagnosisBn ? rx.diagnosisBn : rx.diagnosis);
    setEditNotes(lang === "bn" && rx.clinicalNotesBn ? rx.clinicalNotesBn : rx.clinicalNotes);
    setEditFollowUpPlan(
      (lang === "bn" && rx.followUpPlanBn ? rx.followUpPlanBn : rx.followUpPlan) ?? ""
    );
    setEditTags(rx.conditionTags ?? []);
    setEditIncludeCopy(rx.includeNotesInPatientCopy);
    setEditCustomTag("");
  };

  const handleSaveEdit = (rxId: string) => {
    if (!editDiagnosis.trim()) return;
    const ok = updatePrescriptionNotes({
      prescriptionId: rxId,
      doctorId: currentDoctor.id,
      diagnosis: editDiagnosis,
      clinicalNotes: editNotes,
      followUpPlan: editFollowUpPlan,
      conditionTags: editTags,
      includeNotesInPatientCopy: editIncludeCopy,
    });
    if (ok) {
      showToast(t("doctor.notesUpdatedMsg"), "success");
      setEditingRxId(null);
    }
  };

  const toggleEditTag = (tagKey: string) => {
    setEditTags((prev) =>
      prev.some((x) => x.toLowerCase() === tagKey.toLowerCase())
        ? prev.filter((x) => x.toLowerCase() !== tagKey.toLowerCase())
        : [...prev, tagKey]
    );
  };

  const genderLabel =
    patient.gender === "male"
      ? t("rx.genderMale")
      : patient.gender === "female"
        ? t("rx.genderFemale")
        : t("rx.genderOther");

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/doctor/patients">
          <Button variant="secondary" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            {t("doctor.backToHistory")}
          </Button>
        </Link>
      </div>

      {/* Patient Header Card */}
      <Card className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl text-white font-bold text-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: patient.avatarColor }}
            >
              {(lang === "bn" ? patient.nameBn : patient.name).slice(0, 1)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {lang === "bn" ? patient.nameBn : patient.name}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
                {formatNumber(patient.age, lang)} {lang === "bn" ? "বছর" : "yrs"} · {genderLabel} ·{" "}
                {patient.bloodGroup} · {lang === "bn" ? patient.cityBn : patient.city} ·{" "}
                <span className="font-mono">
                  {lang === "bn" ? formatNumber(patient.phone, lang) : patient.phone}
                </span>
              </p>
            </div>
          </div>

          {patient.familyMembers.length > 0 && (
            <div>
              <select
                value={memberFilter}
                onChange={(e) => setMemberFilter(e.target.value)}
                aria-label={t("patient.patientFor")}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                <option value="all">{t("doctor.allFamilyMembers")}</option>
                <option value="self">
                  {t("doctor.selfOnly", { name: lang === "bn" ? patient.nameBn : patient.name })}
                </option>
                {patient.familyMembers.map((fm) => (
                  <option key={fm.id} value={fm.id}>
                    {lang === "bn" ? fm.nameBn : fm.name} ({lang === "bn" ? fm.relationBn : fm.relation})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Summary chips */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold tabular-nums">
            <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            {t("doctor.totalVisits")}: {formatNumber(allPatientVisits.length, lang)}
          </span>
          {allPatientVisits[0] && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {t("doctor.lastVisit")}: {formatDate(allPatientVisits[0].slotStart, lang)}
            </span>
          )}
          {allConditionTags.map((tg) => (
            <Badge key={tg} tone="indigo">
              {formatConditionTag(tg, lang)}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 w-fit">
          <button
            type="button"
            onClick={() => setDoctorFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              doctorFilter === "all"
                ? "bg-indigo-700 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {t("doctor.allDoctorsVisitsFilter")}
          </button>
          <button
            type="button"
            onClick={() => setDoctorFilter("mine")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              doctorFilter === "mine"
                ? "bg-indigo-700 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {t("doctor.myVisitsFilter")}
          </button>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("doctor.searchRecordsPlaceholder")}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Visit Timeline */}
      {loading ? (
        <SkeletonList rows={3} />
      ) : filteredVisits.length === 0 ? (
        <EmptyState icon={<Calendar className="w-5 h-5" />} title={t("doctor.noVisitMatch")} />
      ) : (
        <div className="space-y-4">
          {filteredVisits.map((appt) => {
            const doc = state.doctors.find((d) => d.id === appt.doctorId);
            const isMine = appt.doctorId === currentDoctor.id;
            const fam = appt.familyMemberId
              ? patient.familyMembers.find((f) => f.id === appt.familyMemberId)
              : undefined;
            const rx = appt.prescriptionId
              ? state.prescriptions.find((r) => r.id === appt.prescriptionId)
              : undefined;
            const rating = state.ratings.find((r) => r.appointmentId === appt.id);
            const vis = getStatusVisual(appt.status);

            const visitTestOrders = rx
              ? rx.testsOrdered.map((tid) => {
                  const catalogItem = state.testCatalog.find((tc) => tc.id === tid);
                  const order = state.testOrders.find(
                    (to) =>
                      to.patientId === patient.id &&
                      to.testId === tid &&
                      (!to.doctorId || to.doctorId === appt.doctorId)
                  );
                  return { tid, catalogItem, order };
                })
              : [];

            const noteText = rx
              ? (lang === "bn" && rx.clinicalNotesBn ? rx.clinicalNotesBn : rx.clinicalNotes)
              : "";
            const isLongNote = noteText.length > NOTE_TRUNCATE_LIMIT;
            const isExpanded = Boolean(rx && expandedNotes[rx.id]);
            const isEditing = Boolean(rx && editingRxId === rx.id);

            return (
              <Card key={appt.id} className="space-y-4">
                {/* Visit card header */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatDateTime(appt.slotStart, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                        {appt.mode === "video" ? (
                          <Video className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        )}
                        {appt.mode === "video" ? t("patient.modeVideo") : t("patient.modeAudio")}
                      </span>
                      {fam && (
                        <Badge tone="neutral">
                          {lang === "bn" ? fam.nameBn : fam.name} ({lang === "bn" ? fam.relationBn : fam.relation})
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {doc ? (lang === "bn" ? doc.nameBn : doc.name) : appt.doctorId}
                      </span>
                      <span>· {doc ? (lang === "bn" ? doc.specialtyBn : doc.specialty) : ""}</span>
                      {isMine && <Badge tone="indigo">{t("doctor.youBadge")}</Badge>}
                    </div>
                  </div>

                  <Badge tone={vis.tone} icon={vis.icon}>
                    {t(`statuses.${appt.status}`)}
                  </Badge>
                </div>

                {/* Symptoms */}
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {t("patient.symptomsLabel")}:{" "}
                  </span>
                  {appt.symptoms}
                </div>

                {/* Prescription & Clinical Notes */}
                {rx && (
                  <div className="space-y-3">
                    {/* Diagnosis + Condition Tags */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {t("doctor.diagnosisLabel")}:{" "}
                        {lang === "bn" && rx.diagnosisBn ? rx.diagnosisBn : rx.diagnosis}
                      </span>
                      {(rx.conditionTags ?? []).map((tg) => (
                        <Badge key={tg} tone="indigo">
                          {formatConditionTag(tg, lang)}
                        </Badge>
                      ))}
                    </div>

                    {/* Clinical Notes Block */}
                    {isEditing ? (
                      <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                            {t("doctor.diagnosisLabel")}
                          </label>
                          <input
                            type="text"
                            value={editDiagnosis}
                            onChange={(e) => setEditDiagnosis(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                              {t("doctor.thoughtsNotesLabel")}
                            </label>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {formatNumber(editNotes.length, lang)}/{formatNumber(2000, lang)}
                            </span>
                          </div>
                          <textarea
                            rows={4}
                            maxLength={2000}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                            {t("doctor.followUpPlanLabel")}
                          </label>
                          <input
                            type="text"
                            value={editFollowUpPlan}
                            onChange={(e) => setEditFollowUpPlan(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            {PRESET_CONDITION_TAGS.map((tag) => {
                              const active = editTags.some((x) => x.toLowerCase() === tag.key.toLowerCase());
                              return (
                                <button
                                  key={tag.key}
                                  type="button"
                                  onClick={() => toggleEditTag(tag.key)}
                                  className={`px-2 py-1 rounded text-xs font-medium border cursor-pointer ${
                                    active
                                      ? "bg-indigo-700 text-white border-indigo-700"
                                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
                                  }`}
                                >
                                  {lang === "bn" ? tag.bn : tag.en}
                                </button>
                              );
                            })}
                            {editTags
                              .filter((c) => !PRESET_CONDITION_TAGS.some((p) => p.key.toLowerCase() === c.toLowerCase()))
                              .map((custom) => (
                                <span
                                  key={custom}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-indigo-700 text-white"
                                >
                                  {custom}
                                  <button type="button" onClick={() => toggleEditTag(custom)} className="cursor-pointer">
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                          </div>
                          <div className="flex gap-2 max-w-xs">
                            <input
                              type="text"
                              value={editCustomTag}
                              onChange={(e) => setEditCustomTag(e.target.value)}
                              placeholder={t("doctor.customTagPlaceholder")}
                              className="flex-1 px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
                            />
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                const c = editCustomTag.trim();
                                if (c && !editTags.some((x) => x.toLowerCase() === c.toLowerCase())) {
                                  setEditTags((prev) => [...prev, c]);
                                }
                                setEditCustomTag("");
                              }}
                            >
                              {t("doctor.addTagBtn")}
                            </Button>
                          </div>
                        </div>

                        <label className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editIncludeCopy}
                            onChange={(e) => setEditIncludeCopy(e.target.checked)}
                            className="accent-indigo-700"
                          />
                          <span>{t("doctor.includeNotesPatientCopy")}</span>
                        </label>

                        <div className="flex justify-end gap-2">
                          <Button variant="secondary" size="sm" onClick={() => setEditingRxId(null)}>
                            {t("app.cancel")}
                          </Button>
                          <Button variant="indigo" size="sm" onClick={() => handleSaveEdit(rx.id)}>
                            {t("doctor.saveNotes")}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {t("doctor.clinicalNotes")}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              — {doc ? (lang === "bn" ? doc.nameBn : doc.name) : ""} (
                              {doc ? (lang === "bn" ? doc.specialtyBn : doc.specialty) : ""}) ·{" "}
                              {formatDate(rx.createdAt, lang)}
                            </span>
                            {rx.isSampleSeed && (
                              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                                {t("doctor.sampleDataBadge")}
                              </span>
                            )}
                            {rx.notesEditedAt && (
                              <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/70 text-[10px] font-medium text-indigo-800 dark:text-indigo-300 tabular-nums">
                                {t("doctor.editedBadge")} · {formatDateTime(rx.notesEditedAt, lang)}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-400">
                              {rx.includeNotesInPatientCopy
                                ? t("doctor.notesIncludedNote")
                                : t("doctor.notesDoctorOnlyNote")}
                            </span>
                          </div>

                          {isMine && (
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<Edit3 className="w-3.5 h-3.5" />}
                              onClick={() => startEditing(rx)}
                            >
                              {t("doctor.editNotes")}
                            </Button>
                          )}
                        </div>

                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          {isLongNote && !isExpanded
                            ? `${noteText.slice(0, NOTE_TRUNCATE_LIMIT)}...`
                            : noteText}
                        </p>

                        {isLongNote && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedNotes((prev) => ({ ...prev, [rx.id]: !prev[rx.id] }))
                            }
                            className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            {isExpanded ? t("doctor.showLess") : t("doctor.readMore")}
                          </button>
                        )}

                        {(rx.followUpPlan || rx.followUpPlanBn) && (
                          <p className="text-xs text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                            <strong className="text-slate-900 dark:text-slate-100">
                              {t("rx.followUpPlan")}:
                            </strong>{" "}
                            {lang === "bn" && rx.followUpPlanBn ? rx.followUpPlanBn : rx.followUpPlan}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Prescription summary + View / Print / Download PDF */}
                    <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 font-mono">
                          {t("rx.rxNumber")}: {rx.rxNumber}
                        </span>
                        <Link to={`/doctor/prescriptions/${rx.id}`}>
                          <Button variant="secondary" size="sm" icon={<FileText className="w-3.5 h-3.5" />}>
                            {t("rx.viewBtn")}
                          </Button>
                        </Link>
                      </div>
                      <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                        {rx.items.map((item, idx) => (
                          <li key={idx}>
                            {item.medicine} — {item.dosage} ({formatNumber(item.days, lang)}{" "}
                            {t("doctor.daysLabel").toLowerCase()})
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tests Ordered */}
                    {visitTestOrders.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <FlaskConical className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          {t("doctor.testsAndReports")}
                        </p>
                        <div className="space-y-1.5">
                          {visitTestOrders.map(({ tid, catalogItem, order }) => {
                            const testVis = order ? getStatusVisual(order.status) : null;
                            return (
                              <div
                                key={tid}
                                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
                              >
                                <span className="font-medium text-slate-900 dark:text-slate-100">
                                  {catalogItem ? (lang === "bn" ? catalogItem.nameBn : catalogItem.name) : tid}
                                </span>
                                <div className="flex items-center gap-2">
                                  {order && testVis && (
                                    <Badge tone={testVis.tone} icon={testVis.icon}>
                                      {t(`statuses.${order.status}`)}
                                    </Badge>
                                  )}
                                  {order && order.status === "report_ready" && (
                                    <Button
                                      variant="secondary"
                                      size="sm"
                                      onClick={() => setViewerReport(order)}
                                    >
                                      {t("doctor.viewReport")}
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Rating given for this visit */}
                {rating && (
                  <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {t("doctor.patientRatingForVisit")}:
                        </span>
                        <StarRating rating={rating.stars} size="sm" />
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          {t("ratings.starOutOfFive", { stars: formatNumber(rating.stars, lang) })}
                        </span>
                        {rating.stars < 5 && (
                          <Badge tone="warning" icon={<AlertTriangle className="w-3 h-3" />}>
                            {t("ratings.below5Badge")}
                          </Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {formatDate(rating.createdAt, lang)}
                      </span>
                    </div>
                    {rating.tags && rating.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {rating.tags.map((tk) => (
                          <span
                            key={tk}
                            className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-[11px] text-slate-700 dark:text-slate-300"
                          >
                            {t(`ratings.${tk}`)}
                          </span>
                        ))}
                      </div>
                    )}
                    {rating.comment && (
                      <p className="text-xs text-slate-700 dark:text-slate-300">{rating.comment}</p>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Sample Report Viewer Modal */}
      <Modal
        open={Boolean(viewerReport)}
        onClose={() => setViewerReport(null)}
        title={t("patient.reportViewerTitle")}
      >
        {viewerReport && (
          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {(() => {
                  const tc = state.testCatalog.find((x) => x.id === viewerReport.testId);
                  return tc ? (lang === "bn" ? tc.nameBn : tc.name) : viewerReport.testId;
                })()}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                File: {viewerReport.reportUrl ?? "sample-lab-report.pdf"}
              </p>
              <p className="text-sm text-slate-800 dark:text-slate-200 pt-2 border-t border-slate-200 dark:border-slate-700">
                {viewerReport.reportSummary ?? "Within normal physiological reference range (Static Demo Sample Report)."}
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setViewerReport(null)}>
                {t("app.close")}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
