import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Mic, MicOff, PhoneOff, Signal, Video, VideoOff, Volume2 } from "lucide-react";
import { Badge } from "../../shared/components/Badge";
import { Button } from "../../shared/components/Button";
import { Card } from "../../shared/components/Card";
import { DoctorStats } from "../../shared/components/DoctorStats";
import { useT } from "../../shared/i18n/useT";
import { useAppStore } from "../../shared/store/AppStore";

export const PatientCallPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const { state, prefs } = useAppStore();
  const { lang, t } = useT();
  const navigate = useNavigate();

  const appt = state.appointments.find((a) => a.id === appointmentId);
  const doctor = appt ? state.doctors.find((d) => d.id === appt.doctorId) : undefined;

  const [muted, setMuted] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState(prefs.lowBandwidth || appt?.mode === "audio");
  const [cameraOff, setCameraOff] = useState(prefs.lowBandwidth || appt?.mode === "audio");

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t("patient.callTitle")}</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {doctor ? (lang === "bn" ? doctor.nameBn : doctor.name) : ""} ·{" "}
            {doctor ? (lang === "bn" ? doctor.specialtyBn : doctor.specialty) : ""}
          </p>
          {doctor && <DoctorStats doctorId={doctor.id} />}
        </div>
        <Badge tone={lowBandwidth ? "warning" : "success"} icon={<Signal className="w-3.5 h-3.5" />}>
          {lowBandwidth ? t("patient.callQualityLow") : t("patient.callQualityGood")}
        </Badge>
      </div>

      <Card className="bg-slate-950 text-white border-slate-800 space-y-6 p-6 sm:p-10">
        <div className="min-h-[240px] flex flex-col items-center justify-center text-center space-y-3">
          {lowBandwidth || cameraOff ? (
            <>
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white border-2 border-teal-400"
                style={{ backgroundColor: doctor?.avatarColor ?? "#0f766e" }}
              >
                {(doctor ? (lang === "bn" ? doctor.nameBn : doctor.name) : "D").slice(0, 1)}
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-teal-300">
                <Volume2 className="w-4 h-4" />
                <span>{t("patient.audioAvatarHint")}</span>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <div className="w-24 h-24 rounded-2xl mx-auto bg-slate-800 border border-slate-700 flex items-center justify-center">
                <Video className="w-10 h-10 text-teal-400" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                {doctor ? (lang === "bn" ? doctor.nameBn : doctor.name) : "Doctor"}
              </p>
              <p className="text-xs text-slate-400">{t("patient.videoPreviewLabel")}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-slate-800">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMuted((v) => !v)}
            icon={muted ? <MicOff className="w-4 h-4 text-red-600" /> : <Mic className="w-4 h-4" />}
          >
            {muted ? t("patient.unmuteMic") : t("patient.muteMic")}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCameraOff((v) => !v)}
            icon={cameraOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
          >
            {cameraOff ? t("patient.camOn") : t("patient.camOff")}
          </Button>

          <button
            type="button"
            onClick={() => {
              const next = !lowBandwidth;
              setLowBandwidth(next);
              if (next) setCameraOff(true);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
              lowBandwidth
                ? "bg-amber-500 text-slate-950 border-amber-400"
                : "bg-slate-800 text-slate-200 border-slate-700"
            }`}
          >
            {t("patient.lowBandwidthToggle")}
          </button>

          <Button
            variant="danger"
            size="sm"
            onClick={() => navigate("/patient/appointments")}
            icon={<PhoneOff className="w-4 h-4" />}
          >
            {t("patient.endCall")}
          </Button>
        </div>
      </Card>
    </div>
  );
};
