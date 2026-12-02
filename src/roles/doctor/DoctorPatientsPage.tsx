import React, { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { formatDate, formatNumber } from "../../shared/utils/format";

export const DoctorPatientsPage: React.FC = () => {
  const { state } = useAppStore();
  const { lang, t } = useT();

  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(state.patients[0]?.id ?? "");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.patients.filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.nameBn} ${p.phone} ${p.city} ${p.cityBn}`.toLowerCase().includes(q);
    });
  }, [state.patients, query]);

  const activePatient = state.patients.find((p) => p.id === selectedId) ?? filtered[0];

  const appts = activePatient
    ? state.appointments.filter((a) => a.patientId === activePatient.id)
    : [];
  const prescriptions = activePatient
    ? state.prescriptions.filter((r) => r.patientId === activePatient.id)
    : [];
  const reports = activePatient
    ? state.testOrders.filter((to) => to.patientId === activePatient.id)
    : [];

  return (
    <div className="max-w-6xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t("doctor.patientsTitle")}</h1>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("doctor.searchPatients")}
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users className="w-5 h-5" />} title={t("app.noData")} />
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            {filtered.map((p) => {
              const selected = activePatient?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    selected ? "bg-indigo-50 border-indigo-600" : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">{lang === "bn" ? p.nameBn : p.name}</p>
                  <p className="text-xs text-slate-600 tabular-nums mt-0.5">
                    {lang === "bn" ? p.cityBn : p.city} · {p.bloodGroup} · {p.phone}
                  </p>
                </button>
              );
            })}
          </div>

          {activePatient && (
            <div className="lg:col-span-8 space-y-4">
              <Card>
                <h2 className="text-lg font-bold text-slate-900">
                  {lang === "bn" ? activePatient.nameBn : activePatient.name}
                </h2>
                <p className="text-xs text-slate-600 tabular-nums mt-0.5">
                  {formatNumber(activePatient.age, lang)} yrs · {activePatient.bloodGroup} ·{" "}
                  {lang === "bn" ? activePatient.cityBn : activePatient.city}
                </p>
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">{t("doctor.pastConsults")}</h3>
                {appts.length === 0 ? (
                  <p className="text-xs text-slate-500">{t("app.noData")}</p>
                ) : (
                  <div className="space-y-2">
                    {appts.map((a) => {
                      const vis = getStatusVisual(a.status);
                      return (
                        <div key={a.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900 tabular-nums">{formatDate(a.slotStart, lang)}</span>
                            <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${a.status}`)}</Badge>
                          </div>
                          <p className="text-slate-700">{a.symptoms}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">{t("doctor.issuedPrescriptions")}</h3>
                {prescriptions.length === 0 ? (
                  <p className="text-xs text-slate-500">{t("app.noData")}</p>
                ) : (
                  <div className="space-y-2">
                    {prescriptions.map((rx) => (
                      <div key={rx.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                        <p className="font-semibold text-slate-900 tabular-nums">{formatDate(rx.createdAt, lang)}</p>
                        <ul className="list-disc pl-4 text-slate-700">
                          {rx.items.map((item, idx) => (
                            <li key={idx}>
                              {item.medicine} — {item.dosage} ({formatNumber(item.days, lang)}d)
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">{t("doctor.labReports")}</h3>
                {reports.length === 0 ? (
                  <p className="text-xs text-slate-500">{t("app.noData")}</p>
                ) : (
                  <div className="space-y-2">
                    {reports.map((rep) => {
                      const tc = state.testCatalog.find((x) => x.id === rep.testId);
                      const vis = getStatusVisual(rep.status);
                      return (
                        <div key={rep.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {tc ? (lang === "bn" ? tc.nameBn : tc.name) : rep.testId}
                            </span>
                            <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${rep.status}`)}</Badge>
                          </div>
                          {rep.reportSummary && <p className="text-slate-700">{rep.reportSummary}</p>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
