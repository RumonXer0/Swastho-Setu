import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Video, Volume2 } from "lucide-react";
import { Badge, getStatusVisual } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { Modal } from "../../shared/components/Modal";
import { Column, Table } from "../../shared/components/Table";
import { Tabs } from "../../shared/components/Tabs";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";
import { Appointment, AppointmentStatus } from "../../shared/types";
import { formatDateTime } from "../../shared/utils/format";

export const DoctorAppointmentsPage: React.FC = () => {
  const { currentDoctor, state, updateAppointmentStatus, rescheduleAppointment, showToast } = useAppStore();
  const { lang, t } = useT();

  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>("all");
  const [dateFilter, setDateFilter] = useState("");
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newSlot, setNewSlot] = useState("");

  const myAppts = useMemo(() => {
    if (!currentDoctor) return [];
    return state.appointments
      .filter((a) => {
        if (a.doctorId !== currentDoctor.id) return false;
        if (statusFilter !== "all" && a.status !== statusFilter) return false;
        if (dateFilter && !a.slotStart.startsWith(dateFilter)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentDoctor, state.appointments, statusFilter, dateFilter]);

  if (!currentDoctor) return null;

  const columns: Column<Appointment>[] = [
    {
      key: "patient",
      header: t("app.rolePatient"),
      render: (appt) => {
        const patient = state.patients.find((p) => p.id === appt.patientId);
        return (
          <div>
            <p className="font-semibold text-slate-900">
              {patient ? (lang === "bn" ? patient.nameBn : patient.name) : appt.patientId}
            </p>
            <p className="text-xs text-slate-500 truncate max-w-[220px]">{appt.symptoms}</p>
          </div>
        );
      },
    },
    {
      key: "slot",
      header: `${t("app.date")} · ${t("app.time")}`,
      render: (appt) => (
        <span className="inline-flex items-center gap-1.5 text-xs tabular-nums whitespace-nowrap">
          {appt.mode === "video" ? <Video className="w-3.5 h-3.5 text-indigo-700" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-700" />}
          {formatDateTime(appt.slotStart, lang)}
        </span>
      ),
    },
    {
      key: "status",
      header: t("app.status"),
      render: (appt) => {
        const vis = getStatusVisual(appt.status);
        return <Badge tone={vis.tone} icon={vis.icon}>{t(`statuses.${appt.status}`)}</Badge>;
      },
    },
    {
      key: "actions",
      header: t("app.actions"),
      align: "right",
      render: (appt) => (
        <div className="flex flex-wrap justify-end gap-1.5">
          {appt.status === "requested" && (
            <>
              <Button
                variant="indigo"
                size="sm"
                onClick={() => {
                  updateAppointmentStatus(appt.id, "confirmed");
                  showToast(t("doctor.apptAccepted"), "success");
                }}
              >
                {t("doctor.accept")}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  updateAppointmentStatus(appt.id, "cancelled");
                  showToast(t("doctor.apptDeclined"), "info");
                }}
              >
                {t("doctor.decline")}
              </Button>
            </>
          )}
          {(appt.status === "confirmed" || appt.status === "in_progress") && (
            <>
              <Link
                to={`/doctor/consult/${appt.id}`}
                onClick={() => {
                  if (appt.status === "confirmed") updateAppointmentStatus(appt.id, "in_progress");
                }}
              >
                <Button variant="indigo" size="sm">
                  {appt.status === "confirmed" ? t("doctor.startConsult") : t("doctor.openConsult")}
                </Button>
              </Link>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setRescheduleTarget(appt);
                  setNewSlot(appt.slotStart.slice(0, 16));
                }}
              >
                {t("patient.reschedule")}
              </Button>
            </>
          )}
          {appt.status === "completed" && (
            <Link to={`/doctor/consult/${appt.id}`}>
              <Button variant="secondary" size="sm">{t("nav.records")}</Button>
            </Link>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t("doctor.queueTitle")}</h1>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label={t("app.date")}
          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
        />
      </div>

      <Tabs
        value={statusFilter}
        onChange={setStatusFilter}
        options={[
          { value: "all", label: t("app.all") },
          { value: "requested", label: t("statuses.requested") },
          { value: "confirmed", label: t("statuses.confirmed") },
          { value: "in_progress", label: t("statuses.in_progress") },
          { value: "completed", label: t("statuses.completed") },
        ]}
      />

      {myAppts.length === 0 ? (
        <EmptyState icon={<Calendar className="w-5 h-5" />} title={t("app.noData")} />
      ) : (
        <Table data={myAppts} columns={columns} keyExtractor={(r) => r.id} />
      )}

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={t("patient.reschedule")}
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!rescheduleTarget || !newSlot) return;
            rescheduleAppointment(rescheduleTarget.id, new Date(newSlot).toISOString());
            setRescheduleTarget(null);
            showToast(t("patient.apptRescheduled"), "success");
          }}
          className="space-y-4"
        >
          <input
            type="datetime-local"
            required
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRescheduleTarget(null)}>{t("app.cancel")}</Button>
            <Button type="submit" variant="indigo">{t("app.confirm")}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
