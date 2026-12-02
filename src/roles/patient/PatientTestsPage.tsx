import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FlaskConical, Search } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { Modal } from "../../shared/components/Modal";
import { StatusTimeline } from "../../shared/components/StatusTimeline";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { TestCatalogItem } from "../../shared/types";
import { formatCurrency, formatDate } from "../../shared/utils/format";

export const PatientTestsPage: React.FC = () => {
  const { currentPatient, state, orderTest, showToast } = useAppStore();
  const { lang, t } = useT();

  const [query, setQuery] = useState("");
  const [selectedTest, setSelectedTest] = useState<TestCatalogItem | null>(null);
  const [clinicId, setClinicId] = useState("clinic-1");
  const [collection, setCollection] = useState<"home" | "hub" | "lab">("hub");
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));

  const labClinics = useMemo(
    () => state.clinics.filter((c) => c.kind === "lab" || c.kind === "both"),
    [state.clinics]
  );

  const filteredTests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.testCatalog.filter((tc) => {
      if (!q) return true;
      return `${tc.name} ${tc.nameBn} ${tc.category} ${tc.categoryBn}`.toLowerCase().includes(q);
    });
  }, [state.testCatalog, query]);

  const myOrders = useMemo(() => {
    if (!currentPatient) return [];
    return state.testOrders
      .filter((o) => o.patientId === currentPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentPatient, state.testOrders]);

  if (!currentPatient) return null;

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest) return;
    orderTest({
      patientId: currentPatient.id,
      orderedBy: "patient",
      clinicId,
      testId: selectedTest.id,
      collection,
      scheduledDate,
    });
    setSelectedTest(null);
    showToast(t("patient.testBookedSuccess"), "success");
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("patient.testsTitle")}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("patient.testsSub")}</p>
      </div>

      {/* My Test Orders */}
      {myOrders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("patient.myTestOrders")}</h2>
          <div className="space-y-3">
            {myOrders.map((order) => {
              const test = state.testCatalog.find((tc) => tc.id === order.testId);
              const clinic = state.clinics.find((c) => c.id === order.clinicId);
              const vis = getStatusVisual(order.status);

              return (
                <Card key={order.id} padding="sm" className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {test ? (lang === "bn" ? test.nameBn : test.name) : order.testId}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {clinic ? (lang === "bn" ? clinic.nameBn : clinic.name) : order.clinicId} · {order.collection} ·{" "}
                        {formatDate(order.scheduledDate ?? order.createdAt, lang)}
                      </p>
                    </div>
                    <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${order.status}`)}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusTimeline
                      accent="teal"
                      currentKey={order.status}
                      steps={[
                        { key: "ordered", label: t("statuses.ordered") },
                        { key: "sample_assigned", label: t("statuses.sample_assigned") },
                        { key: "sample_collected", label: t("statuses.sample_collected") },
                        { key: "report_ready", label: t("statuses.report_ready") },
                      ]}
                    />
                    {order.status === "report_ready" && (
                      <Link to="/patient/records">
                        <Button variant="secondary" size="sm">{t("patient.viewReport")}</Button>
                      </Link>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Catalog Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("patient.searchTestsPlaceholder")}
          aria-label={t("patient.searchTestsPlaceholder")}
          className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredTests.map((tc) => (
          <Card key={tc.id} padding="sm" className="flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{lang === "bn" ? tc.nameBn : tc.name}</h3>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                  {formatCurrency(tc.price, lang)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lang === "bn" ? tc.categoryBn : tc.category} · {lang === "bn" ? tc.sampleTypeBn : tc.sampleType}
              </p>
              <p className="text-[11px] mt-1 font-medium text-slate-700 dark:text-slate-300">
                {tc.fastingRequired ? t("patient.fastingRequired") : t("patient.noFasting")}
              </p>
            </div>
            <Button
              variant="teal"
              size="sm"
              className="w-full"
              icon={<FlaskConical className="w-3.5 h-3.5" />}
              onClick={() => {
                setSelectedTest(tc);
                setClinicId(labClinics[0]?.id ?? "clinic-1");
              }}
            >
              {t("patient.bookTest")}
            </Button>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(selectedTest)}
        onClose={() => setSelectedTest(null)}
        title={selectedTest ? (lang === "bn" ? selectedTest.nameBn : selectedTest.name) : ""}
      >
        <form onSubmit={handleConfirmBooking} className="space-y-4">
          <div>
            <label htmlFor="test-lab" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("patient.chooseLab")}
            </label>
            <select
              id="test-lab"
              value={clinicId}
              onChange={(e) => setClinicId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {labClinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === "bn" ? c.nameBn : c.name} ({lang === "bn" ? c.cityBn : c.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t("patient.collectionType")}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["home", "hub", "lab"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCollection(c)}
                  className={`p-2.5 rounded-lg border text-xs font-medium cursor-pointer ${
                    collection === c
                      ? "bg-teal-50 dark:bg-teal-950/60 border-teal-700 dark:border-teal-500 text-teal-900 dark:text-teal-200"
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {c === "home"
                    ? t("patient.collectionHome")
                    : c === "hub"
                    ? t("patient.collectionHub")
                    : t("patient.collectionLab")}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="test-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t("app.date")}
            </label>
            <input
              id="test-date"
              type="date"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelectedTest(null)}>{t("app.cancel")}</Button>
            <Button type="submit" variant="teal">{t("patient.confirmTestOrder")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
