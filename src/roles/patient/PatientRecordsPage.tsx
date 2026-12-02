import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, FlaskConical, Pill, Trash2, UserPlus, Users } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { Tabs } from "../../shared/components/Tabs";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Prescription, TestOrder } from "../../shared/types";
import { formatDate, formatNumber } from "../../shared/utils/format";

export const PatientRecordsPage: React.FC = () => {
  const {
    currentPatient,
    state,
    prefillCartFromPrescription,
    addFamilyMember,
    removeFamilyMember,
    showToast,
  } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const [tab, setTab] = useState<"prescriptions" | "reports" | "family">("prescriptions");
  const [viewerReport, setViewerReport] = useState<TestOrder | null>(null);
  const [fmName, setFmName] = useState("");
  const [fmRelation, setFmRelation] = useState("");
  const [fmAge, setFmAge] = useState("");
  const [fmError, setFmError] = useState("");

  const prescriptions = useMemo(() => {
    if (!currentPatient) return [];
    return state.prescriptions
      .filter((p) => p.patientId === currentPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentPatient, state.prescriptions]);

  const readyReports = useMemo(() => {
    if (!currentPatient) return [];
    return state.testOrders.filter((to) => to.patientId === currentPatient.id && to.status === "report_ready");
  }, [currentPatient, state.testOrders]);

  if (!currentPatient) return null;

  const handleOrderRx = (rx: Prescription) => {
    const res = prefillCartFromPrescription(rx);
    if (res.matchedCount > 0 && res.clinicName) {
      showToast(t("patient.prefilledCartMsg", { clinic: res.clinicName }), "success");
      navigate("/patient/cart");
    } else {
      showToast(t("patient.noMatchStockMsg"), "info");
      navigate("/patient/medicines");
    }
  };

  const handleAddFamily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fmName.trim() || !fmRelation.trim() || !Number(fmAge) || Number(fmAge) <= 0) {
      setFmError(t("auth.errRequired"));
      return;
    }
    setFmError("");
    addFamilyMember(currentPatient.id, {
      name: fmName.trim(),
      nameBn: fmName.trim(),
      relation: fmRelation.trim(),
      relationBn: fmRelation.trim(),
      age: Number(fmAge),
    });
    setFmName("");
    setFmRelation("");
    setFmAge("");
    showToast(t("patient.familyAdded"), "success");
  };

  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("patient.recordsTitle")}</h1>

      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "prescriptions", label: t("patient.prescriptionsTab"), count: prescriptions.length },
          { value: "reports", label: t("patient.reportsTab"), count: readyReports.length },
          { value: "family", label: t("patient.familyTab"), count: currentPatient.familyMembers.length },
        ]}
      />

      {tab === "prescriptions" && (
        <div className="space-y-4">
          {prescriptions.length === 0 ? (
            <EmptyState icon={<FileText className="w-5 h-5" />} title={t("patient.noPrescriptions")} />
          ) : (
            prescriptions.map((rx) => {
              const doc = state.doctors.find((d) => d.id === rx.doctorId);
              return (
                <Card key={rx.id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {doc ? (lang === "bn" ? doc.nameBn : doc.name) : rx.doctorId}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {rx.rxNumber} · {doc ? (lang === "bn" ? doc.specialtyBn : doc.specialty) : ""} · {formatDate(rx.createdAt, lang)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/patient/records/prescriptions/${rx.id}`}>
                        <Button variant="secondary" size="sm" icon={<FileText className="w-3.5 h-3.5" />}>
                          {t("rx.viewBtn")}
                        </Button>
                      </Link>
                      <Button
                        variant="teal"
                        size="sm"
                        icon={<Pill className="w-3.5 h-3.5" />}
                        onClick={() => handleOrderRx(rx)}
                      >
                        {t("patient.orderTheseMedicines")}
                      </Button>
                    </div>
                  </div>

                  {rx.diagnosis && (
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {t("rx.diagnosisLabel")}:{" "}
                      {lang === "bn" && rx.diagnosisBn ? rx.diagnosisBn : rx.diagnosis}
                    </p>
                  )}

                  <ul className="space-y-1.5 text-sm">
                    {rx.items.map((item, i) => (
                      <li key={i} className="flex flex-wrap justify-between gap-2 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 rounded-lg">
                        <span className="font-medium text-slate-900 dark:text-slate-100">{item.medicine}</span>
                        <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                          {item.dosage} · {formatNumber(item.days, lang)}d
                        </span>
                      </li>
                    ))}
                  </ul>

                  {rx.advice && <p className="text-xs text-slate-700 dark:text-slate-300">{rx.advice}</p>}
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === "reports" && (
        <div className="space-y-3">
          {readyReports.length === 0 ? (
            <EmptyState icon={<FlaskConical className="w-5 h-5" />} title={t("patient.noReports")} />
          ) : (
            readyReports.map((rep) => {
              const test = state.testCatalog.find((tc) => tc.id === rep.testId);
              const clinic = state.clinics.find((c) => c.id === rep.clinicId);
              return (
                <Card key={rep.id} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {test ? (lang === "bn" ? test.nameBn : test.name) : rep.testId}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {clinic ? (lang === "bn" ? clinic.nameBn : clinic.name) : rep.clinicId} ·{" "}
                      {formatDate(rep.createdAt, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="success">{t("statuses.report_ready")}</Badge>
                    <Button variant="secondary" size="sm" onClick={() => setViewerReport(rep)}>
                      {t("patient.viewReport")}
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === "family" && (
        <div className="space-y-4">
          {currentPatient.familyMembers.length === 0 ? (
            <EmptyState icon={<Users className="w-5 h-5" />} title={t("app.noData")} />
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {currentPatient.familyMembers.map((fm) => (
                <Card key={fm.id} padding="sm" className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{lang === "bn" ? fm.nameBn : fm.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      {lang === "bn" ? fm.relationBn : fm.relation} · {formatNumber(fm.age, lang)} yrs
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t("app.remove")}
                    onClick={() => removeFamilyMember(currentPatient.id, fm.id)}
                    className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Card>
              ))}
            </div>
          )}

          <Card>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">{t("patient.addFamilyMember")}</h2>
            <form onSubmit={handleAddFamily} className="grid sm:grid-cols-4 gap-3 items-end">
              <div>
                <label htmlFor="fm-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("auth.fullName")}
                </label>
                <input
                  id="fm-name"
                  type="text"
                  value={fmName}
                  onChange={(e) => setFmName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="fm-rel" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("patient.relationLabel")}
                </label>
                <input
                  id="fm-rel"
                  type="text"
                  value={fmRelation}
                  onChange={(e) => setFmRelation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="fm-age" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t("auth.age")}
                </label>
                <input
                  id="fm-age"
                  type="number"
                  value={fmAge}
                  onChange={(e) => setFmAge(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
              <Button type="submit" variant="teal" icon={<UserPlus className="w-4 h-4" />}>
                {t("app.add")}
              </Button>
            </form>
            {fmError && <p className="text-xs text-red-600 dark:text-red-400 mt-2">{fmError}</p>}
          </Card>
        </div>
      )}

      <Modal
        open={Boolean(viewerReport)}
        onClose={() => setViewerReport(null)}
        title={t("patient.reportViewerTitle")}
      >
        {viewerReport && (
          <div className="space-y-3 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {state.testCatalog.find((tc) => tc.id === viewerReport.testId)?.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                File: {viewerReport.reportUrl ?? "sample-lab-report.pdf"}
              </p>
              <p className="text-sm text-slate-800 dark:text-slate-200 pt-2 border-t border-slate-200 dark:border-slate-700">
                {viewerReport.reportSummary ?? "Within normal physiological reference range (Static Demo Sample Report)."}
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setViewerReport(null)}>{t("app.close")}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
