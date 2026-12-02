import React, { useMemo, useState } from "react";
import { FlaskConical, Upload } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { StatusTimeline } from "../../shared/components/StatusTimeline";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { TestOrder } from "../../shared/types";
import { formatDate } from "../../shared/utils/format";

export const ClinicTestsPage: React.FC = () => {
  const { currentClinic, state, advanceTestStatus, showToast } = useAppStore();
  const { lang, t } = useT();

  const [reportTarget, setReportTarget] = useState<TestOrder | null>(null);
  const [samplePdfName, setSamplePdfName] = useState("lab-report-verified-2026.pdf");
  const [summaryText, setSummaryText] = useState(
    "Parameters within expected reference range. Recommended clinical correlation by attending doctor."
  );

  const testQueue = useMemo(() => {
    if (!currentClinic) return [];
    return state.testOrders
      .filter((to) => to.clinicId === currentClinic.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentClinic, state.testOrders]);

  if (!currentClinic) return null;

  return (
    <div className="max-w-5xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {t("clinic.testsTitle")}
      </h1>

      {testQueue.length === 0 ? (
        <EmptyState icon={<FlaskConical className="w-5 h-5" />} title={t("app.noData")} />
      ) : (
        <div className="space-y-4">
          {testQueue.map((to) => {
            const patient = state.patients.find((p) => p.id === to.patientId);
            const test = state.testCatalog.find((tc) => tc.id === to.testId);
            const vis = getStatusVisual(to.status);

            return (
              <Card key={to.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {test ? (lang === "bn" ? test.nameBn : test.name) : to.testId}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {patient ? (lang === "bn" ? patient.nameBn : patient.name) : to.patientId} · {to.collection} ·{" "}
                      {formatDate(to.scheduledDate ?? to.createdAt, lang)}
                    </p>
                  </div>
                  <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${to.status}`)}</Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusTimeline
                    accent="amber"
                    currentKey={to.status}
                    steps={[
                      { key: "ordered", label: t("statuses.ordered") },
                      { key: "sample_assigned", label: t("statuses.sample_assigned") },
                      { key: "sample_collected", label: t("statuses.sample_collected") },
                      { key: "report_ready", label: t("statuses.report_ready") },
                    ]}
                  />

                  <div className="flex items-center gap-2">
                    {to.status === "ordered" && (
                      <Button
                        variant="amber"
                        size="sm"
                        onClick={() => {
                          advanceTestStatus(to.id, "sample_assigned");
                          showToast(t("clinic.orderUpdated"), "success");
                        }}
                      >
                        {t("clinic.assignSample")}
                      </Button>
                    )}
                    {to.status === "sample_assigned" && (
                      <Button
                        variant="amber"
                        size="sm"
                        onClick={() => {
                          advanceTestStatus(to.id, "sample_collected");
                          showToast(t("clinic.orderUpdated"), "success");
                        }}
                      >
                        {t("clinic.collectSample")}
                      </Button>
                    )}
                    {to.status === "sample_collected" && (
                      <Button
                        variant="amber"
                        size="sm"
                        icon={<Upload className="w-3.5 h-3.5" />}
                        onClick={() => setReportTarget(to)}
                      >
                        {t("clinic.uploadReport")}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title={t("clinic.uploadReport")}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reportTarget) return;
            advanceTestStatus(reportTarget.id, "report_ready", samplePdfName, summaryText);
            setReportTarget(null);
            showToast(t("clinic.reportAttached"), "success");
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="rep-pdf" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("clinic.chooseSampleReport")}
            </label>
            <select
              id="rep-pdf"
              value={samplePdfName}
              onChange={(e) => setSamplePdfName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
            >
              <option value="lab-report-verified-2026.pdf">lab-report-verified-2026.pdf</option>
              <option value="cbc-hematology-panel-sample.pdf">cbc-hematology-panel-sample.pdf</option>
              <option value="hba1c-biochemistry-sample.pdf">hba1c-biochemistry-sample.pdf</option>
            </select>
          </div>
          <div>
            <label htmlFor="rep-sum" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Summary
            </label>
            <textarea
              id="rep-sum"
              rows={3}
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReportTarget(null)}>{t("app.cancel")}</Button>
            <Button type="submit" variant="amber">{t("app.confirm")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
