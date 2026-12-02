import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Video, Volume2 } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { Tabs } from "../../shared/components/Tabs";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Appointment } from "../../shared/types";
import { formatDateTime } from "../../shared/utils/format";

export const PatientAppointmentsPage: React.FC = () => {
  const { currentPatient, state, updateAppointmentStatus, rescheduleAppointment, showToast } = useAppStore();
  const { lang, t } = useT();

  const [tab, setTab] = useState<"upcoming" | "past" | "cancelled">("upcoming");
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newSlot, setNewSlot] = useState("");

  const myAppointments = useMemo(() => {
    if (!currentPatient) return [];
    return state.appointments
      .filter((a) => a.patientId === currentPatient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentPatient, state.appointments]);

  const upcoming = myAppointments.filter((a) => ["requested", "confirmed", "in_progress"].includes(a.status));
  const past = myAppointments.filter((a) => a.status === "completed");
  const cancelled = myAppointments.filter((a) => a.status === "cancelled");

  const list = tab === "upcoming" ? upcoming : tab === "past" ? past : cancelled;

  const openReschedule = (appt: Appointment) => {
    setRescheduleTarget(appt);
    const tomorrow = new Date(Date.now() + 86400000);
    tomorrow.setHours(18, 0, 0, 0);
    setNewSlot(tomorrow.toISOString().slice(0, 16));
  };

  const confirmReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || !newSlot) return;
    rescheduleAppointment(rescheduleTarget.id, new Date(newSlot).toISOString());
    setRescheduleTarget(null);
    showToast(t("patient.apptRescheduled"), "success");
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t("nav.appointments")}</h1>
        <Link to="/patient/doctors">
          <Button variant="teal" size="sm">{t("patient.bookOneNow")}</Button>
        </Link>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "upcoming", label: t("patient.upcomingTab"), count: upcoming.length },
          { value: "past", label: t("patient.pastTab"), count: past.length },
          { value: "cancelled", label: t("patient.cancelledTab"), count: cancelled.length },
        ]}
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-5 h-5" />}
          title={t("patient.noAppointmentsInTab")}
          action={
            <Link to="/patient/doctors">
              <Button variant="teal" size="sm">{t("patient.bookOneNow")}</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((appt) => {
            const doc = state.doctors.find((d) => d.id === appt.doctorId);
            const fam = currentPatient?.familyMembers.find((f) => f.id === appt.familyMemberId);
            const vis = getStatusVisual(appt.status);

            return (
              <Card key={appt.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      {doc ? (lang === "bn" ? doc.nameBn : doc.name) : appt.doctorId}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {doc ? (lang === "bn" ? doc.specialtyBn : doc.specialty) : ""} ·{" "}
                      {fam ? (lang === "bn" ? fam.nameBn : fam.name) : t("patient.myself")}
                    </p>
                  </div>
                  <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${appt.status}`)}</Badge>
                </div>

                <p className="text-sm text-slate-700">{appt.symptoms}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 tabular-nums">
                    {appt.mode === "video" ? <Video className="w-3.5 h-3.5 text-teal-700" /> : <Volume2 className="w-3.5 h-3.5 text-teal-700" />}
                    {formatDateTime(appt.slotStart, lang)}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {(appt.status === "confirmed" || appt.status === "in_progress") && (
                      <Link to={`/patient/call/${appt.id}`}>
                        <Button variant="teal" size="sm">{t("patient.joinCall")}</Button>
                      </Link>
                    )}
                    {(appt.status === "requested" || appt.status === "confirmed") && (
                      <>
                        <Button variant="secondary" size="sm" onClick={() => openReschedule(appt)}>
                          {t("patient.reschedule")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            updateAppointmentStatus(appt.id, "cancelled");
                            showToast(t("patient.apptCancelled"), "info");
                          }}
                        >
                          {t("patient.cancelAppt")}
                        </Button>
                      </>
                    )}
                    {appt.status === "completed" && appt.prescriptionId && (
                      <Link to="/patient/records">
                        <Button variant="secondary" size="sm">{t("nav.records")}</Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={t("patient.reschedule")}
        maxWidth="sm"
      >
        <form onSubmit={confirmReschedule} className="space-y-4">
          <div>
            <label htmlFor="resched-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t("app.date")} &amp; {t("app.time")}
            </label>
            <input
              id="resched-input"
              type="datetime-local"
              required
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRescheduleTarget(null)}>{t("app.cancel")}</Button>
            <Button type="submit" variant="teal">{t("app.confirm")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
