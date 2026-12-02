import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, FileText, Star, Video, Volume2 } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { EmptyState } from "../../shared/components/EmptyState";
import { RateDoctorModal } from "../../shared/components/RateDoctorModal";
import { RescheduleModal } from "../../shared/components/RescheduleModal";
import { Tabs } from "../../shared/components/Tabs";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Appointment } from "../../shared/types";
import { formatDateTime, toBnDigits } from "../../shared/utils/format";

export const PatientAppointmentsPage: React.FC = () => {
  const { currentPatient, state, updateAppointmentStatus, showToast } = useAppStore();
  const { lang, t } = useT();

  const [tab, setTab] = useState<"upcoming" | "past" | "cancelled">("upcoming");
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [ratingTarget, setRatingTarget] = useState<Appointment | null>(null);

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

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          {t("nav.appointments")}
        </h1>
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
            const existingRating = state.ratings.find((r) => r.appointmentId === appt.id);
            const vis = getStatusVisual(appt.status);

            return (
              <Card key={appt.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {doc ? (lang === "bn" ? doc.nameBn : doc.name) : appt.doctorId}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {doc ? (lang === "bn" ? doc.specialtyBn : doc.specialty) : ""} ·{" "}
                      {fam ? (lang === "bn" ? fam.nameBn : fam.name) : t("patient.myself")}
                    </p>
                    {doc && <DoctorStats doctorId={doc.id} />}
                  </div>
                  <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${appt.status}`)}</Badge>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300">{appt.symptoms}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {appt.mode === "video" ? <Video className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" /> : <Volume2 className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />}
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
                        <Button variant="secondary" size="sm" onClick={() => setRescheduleTarget(appt)}>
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
                    {appt.status === "completed" && (
                      <>
                        {existingRating ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2.5 py-1 rounded-lg tabular-nums">
                              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                              {t("ratings.yourRating", {
                                stars: lang === "bn" ? toBnDigits(String(existingRating.stars)) : String(existingRating.stars),
                              })}
                            </span>
                            <Button variant="secondary" size="sm" onClick={() => setRatingTarget(appt)}>
                              {t("app.edit")}
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="teal"
                            size="sm"
                            icon={<Star className="w-3.5 h-3.5" />}
                            onClick={() => setRatingTarget(appt)}
                          >
                            {t("ratings.rateDoctor")}
                          </Button>
                        )}
                        {appt.prescriptionId && (
                          <Link to={`/patient/records/prescriptions/${appt.prescriptionId}`}>
                            <Button variant="secondary" size="sm" icon={<FileText className="w-3.5 h-3.5" />}>
                              {t("rx.viewBtn")}
                            </Button>
                          </Link>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <RescheduleModal
        appointment={rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        variant="teal"
      />

      <RateDoctorModal
        open={Boolean(ratingTarget)}
        onClose={() => setRatingTarget(null)}
        appointment={ratingTarget}
      />
    </div>
  );
};
