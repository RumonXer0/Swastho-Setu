import React, { useMemo, useState } from "react";
import { Droplets, Pill, ShieldAlert, Siren } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { StatusTimeline } from "../../shared/components/StatusTimeline";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatDateTime, formatNumber } from "../../shared/utils/format";

export const PatientEmergencyPage: React.FC = () => {
  const { currentPatient, state, createEmergencyRequest, showToast } = useAppStore();
  const { lang, t } = useT();

  const [reqType, setReqType] = useState<"blood" | "medicine">("blood");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [bags, setBags] = useState("2");
  const [medicineText, setMedicineText] = useState("");
  const [place, setPlace] = useState("");
  const [urgency, setUrgency] = useState<"critical" | "high" | "normal">("critical");
  const [error, setError] = useState("");

  const myRequests = useMemo(() => {
    if (!currentPatient) return [];
    return state.emergencies
      .filter((e) => e.patientId === currentPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentPatient, state.emergencies]);

  if (!currentPatient) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!place.trim()) {
      setError(t("auth.errRequired"));
      return;
    }
    if (reqType === "medicine" && !medicineText.trim()) {
      setError(t("auth.errRequired"));
      return;
    }
    setError("");
    createEmergencyRequest({
      patientId: currentPatient.id,
      type: reqType,
      bloodGroup: reqType === "blood" ? bloodGroup : undefined,
      bags: reqType === "blood" ? Math.max(1, Number(bags) || 1) : undefined,
      medicineText: reqType === "medicine" ? medicineText : undefined,
      place,
      urgency,
    });
    setPlace("");
    setMedicineText("");
    showToast(t("patient.sosPosted"), "success");
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{t("patient.emergencyTitle")}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("patient.emergencySub")}</p>
      </div>

      {/* Big Red SOS Mode Selector + Form */}
      <Card className="border-red-200 dark:border-red-900/80 space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setReqType("blood")}
            className={`flex items-center justify-center gap-2.5 p-4 rounded-xl border text-sm font-bold cursor-pointer transition-colors ${
              reqType === "blood"
                ? "bg-red-600 text-white border-red-600"
                : "bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-300 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-950/70"
            }`}
          >
            <Droplets className="w-5 h-5" />
            <span>{t("patient.sosBloodBtn")}</span>
          </button>
          <button
            type="button"
            onClick={() => setReqType("medicine")}
            className={`flex items-center justify-center gap-2.5 p-4 rounded-xl border text-sm font-bold cursor-pointer transition-colors ${
              reqType === "medicine"
                ? "bg-red-600 text-white border-red-600"
                : "bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-300 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-950/70"
            }`}
          >
            <Pill className="w-5 h-5" />
            <span>{t("patient.sosMedBtn")}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {reqType === "blood" ? (
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="emg-bg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("auth.bloodGroup")}
                </label>
                <select
                  id="emg-bg"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="emg-bags" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("patient.bagsNeeded")}
                </label>
                <input
                  id="emg-bags"
                  type="number"
                  min={1}
                  max={6}
                  value={bags}
                  onChange={(e) => setBags(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 tabular-nums"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="emg-med" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("patient.medicineNeededLabel")}
              </label>
              <input
                id="emg-med"
                type="text"
                value={medicineText}
                onChange={(e) => setMedicineText(e.target.value)}
                placeholder={t("patient.medicineNeededPlaceholder")}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="emg-place" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("patient.hospitalWard")}
              </label>
              <input
                id="emg-place"
                type="text"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder={t("patient.hospitalPlaceholder")}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>
            <div>
              <label htmlFor="emg-urg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("patient.urgencyLevel")}
              </label>
              <select
                id="emg-urg"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as "critical" | "high" | "normal")}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="critical">{t("statuses.critical")}</option>
                <option value="high">{t("statuses.high")}</option>
                <option value="normal">{t("statuses.normal")}</option>
              </select>
            </div>
          </div>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-400 inline-flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              <span>{t("patient.donorEligibilityNote")}</span>
            </p>
            <Button type="submit" variant="danger" size="lg" icon={<Siren className="w-4 h-4" />}>
              {t("patient.submitSos")}
            </Button>
          </div>
        </form>
      </Card>

      {/* My Requests */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("patient.myEmergencies")}</h2>
        {myRequests.length === 0 ? (
          <EmptyState icon={<Siren className="w-5 h-5" />} title={t("app.noData")} />
        ) : (
          <div className="space-y-3">
            {myRequests.map((req) => {
              const vis = getStatusVisual(req.status);
              const urgVis = getStatusVisual(req.urgency);
              return (
                <Card key={req.id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {req.type === "blood"
                          ? `${req.bloodGroup} (${formatNumber(req.bags ?? 1, lang)} bags)`
                          : req.medicineText}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{req.place} · {formatDateTime(req.createdAt, lang)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={urgVis.tone} icon={urgVis.icon}>{t(`statuses.${req.urgency}`)}</Badge>
                      <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${req.status}`)}</Badge>
                    </div>
                  </div>

                  {req.matchedWith && (
                    <p className="text-xs font-medium text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 rounded-lg px-3 py-2">
                      {t("patient.matchedWithLabel")}: {req.matchedWith}
                    </p>
                  )}

                  <StatusTimeline
                    accent="teal"
                    currentKey={req.status}
                    cancelledLabel={t("statuses.cancelled")}
                    steps={[
                      { key: "queued", label: t("statuses.queued") },
                      { key: "matched", label: t("statuses.matched") },
                      { key: "dispatching", label: t("statuses.dispatching") },
                      { key: "delivered", label: t("statuses.delivered") },
                    ]}
                  />
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
