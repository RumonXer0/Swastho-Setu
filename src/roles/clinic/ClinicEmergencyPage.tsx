import React, { useMemo, useState } from "react";
import { PhoneCall, Siren } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { StatusTimeline } from "../../shared/components/StatusTimeline";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatDateTime, formatNumber } from "../../shared/utils/format";

export const ClinicEmergencyPage: React.FC = () => {
  const { currentClinic, state, respondEmergencyRequest, advanceEmergencyStatus, showToast } = useAppStore();
  const { lang, t } = useT();

  const [bgFilter, setBgFilter] = useState("all");

  const openRequests = useMemo(
    () =>
      state.emergencies
        .filter((e) => e.status === "queued")
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [state.emergencies]
  );

  const myResponses = useMemo(() => {
    if (!currentClinic) return [];
    return state.emergencies
      .filter((e) => e.respondingClinicId === currentClinic.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentClinic, state.emergencies]);

  const donors = useMemo(() => {
    return state.donors.filter((d) => bgFilter === "all" || d.bloodGroup === bgFilter);
  }, [state.donors, bgFilter]);

  if (!currentClinic) return null;

  return (
    <div className="max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
        {t("clinic.emergencyBoardTitle")}
      </h1>

      {/* Open Requests */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("clinic.openRequests")}</h2>
        {openRequests.length === 0 ? (
          <EmptyState icon={<Siren className="w-5 h-5" />} title={t("app.noData")} />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {openRequests.map((req) => {
              const patient = state.patients.find((p) => p.id === req.patientId);
              const urgVis = getStatusVisual(req.urgency);
              const matchedDonor =
                req.type === "blood"
                  ? state.donors.find((d) => d.bloodGroup === req.bloodGroup && d.available)
                  : undefined;

              return (
                <Card key={req.id} className="space-y-3 !border-red-200 dark:!border-red-900/60">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {req.type === "blood"
                          ? `${req.bloodGroup} (${formatNumber(req.bags ?? 1, lang)} bags)`
                          : req.medicineText}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {patient ? (lang === "bn" ? patient.nameBn : patient.name) : req.patientId} · {req.place}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {formatDateTime(req.createdAt, lang)}
                      </p>
                    </div>
                    <Badge tone={urgVis.tone} icon={urgVis.icon}>{t(`statuses.${req.urgency}`)}</Badge>
                  </div>

                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      const matchText =
                        req.type === "blood" && matchedDonor
                          ? `${matchedDonor.name} (${matchedDonor.bloodGroup}) via ${currentClinic.name}`
                          : `Dispatch Rider · ${currentClinic.name}`;
                      respondEmergencyRequest(req.id, currentClinic.id, matchText);
                      showToast(t("clinic.orderUpdated"), "success");
                    }}
                  >
                    {t("clinic.respondBtn")}
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* My Active Responses */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("clinic.myResponses")}</h2>
        {myResponses.length === 0 ? (
          <EmptyState icon={<Siren className="w-5 h-5" />} title={t("app.noData")} />
        ) : (
          <div className="space-y-3">
            {myResponses.map((req) => {
              const vis = getStatusVisual(req.status);
              const nextStatus =
                req.status === "matched" ? "dispatching" : req.status === "dispatching" ? "delivered" : undefined;

              return (
                <Card key={req.id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {req.type === "blood"
                          ? `${req.bloodGroup} (${formatNumber(req.bags ?? 1, lang)} bags)`
                          : req.medicineText}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{req.place} · {req.matchedWith}</p>
                    </div>
                    <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${req.status}`)}</Badge>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <StatusTimeline
                      accent="amber"
                      currentKey={req.status}
                      steps={[
                        { key: "queued", label: t("statuses.queued") },
                        { key: "matched", label: t("statuses.matched") },
                        { key: "dispatching", label: t("statuses.dispatching") },
                        { key: "delivered", label: t("statuses.delivered") },
                      ]}
                    />
                    {nextStatus && (
                      <Button
                        variant="amber"
                        size="sm"
                        onClick={() => {
                          advanceEmergencyStatus(req.id, nextStatus);
                          showToast(t("clinic.orderUpdated"), "success");
                        }}
                      >
                        {t("clinic.advanceEmergency")}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Donor Directory */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t("clinic.donorDirectoryTitle")}</h2>
          <select
            value={bgFilter}
            onChange={(e) => setBgFilter(e.target.value)}
            aria-label={t("clinic.filterBloodGroup")}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
          >
            <option value="all">{t("clinic.filterBloodGroup")}: {t("app.all")}</option>
            {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {donors.map((d) => (
            <Card key={d.id} padding="sm" className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-bold text-red-800 dark:text-red-300">
                    {d.bloodGroup}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {lang === "bn" ? d.nameBn : d.name}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {lang === "bn" ? d.areaBn : d.area}, {lang === "bn" ? d.cityBn : d.city}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled={!d.available}
                icon={<PhoneCall className="w-3.5 h-3.5" />}
                onClick={() => showToast(t("clinic.donorContacted", { name: d.name }), "info")}
              >
                {t("clinic.contactDonor")}
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
