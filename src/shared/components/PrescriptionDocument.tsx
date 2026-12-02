import React, { useRef, useState } from "react";
import { Download, Loader2, Printer, ShieldAlert } from "lucide-react";
import { useT } from "../i18n/useT";
import { useAppStore } from "../store/AppStore";
import { Prescription } from "../types";
import { formatDate, formatNumber } from "../utils/format";
import { Button } from "./Button";

interface PrescriptionDocumentProps {
  prescription: Prescription;
}

export const PrescriptionDocument: React.FC<PrescriptionDocumentProps> = ({ prescription }) => {
  const { state, showToast } = useAppStore();
  const { lang, t } = useT();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const doctor = state.doctors.find((d) => d.id === prescription.doctorId);
  const tests = prescription.testsOrdered
    .map((tid) => state.testCatalog.find((tc) => tc.id === tid))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const genderLabel =
    prescription.patientGenderSnapshot === "male"
      ? t("rx.genderMale")
      : prescription.patientGenderSnapshot === "female"
        ? t("rx.genderFemale")
        : t("rx.genderOther");

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!sheetRef.current || downloading) return;
    setDownloading(true);
    try {
      const mod = await import("html2pdf.js");
      const html2pdf = mod.default ?? (mod as unknown as typeof import("html2pdf.js"));
      const safeName = prescription.patientNameSnapshot
        .replace(/[^a-zA-Z0-9\u0980-\u09FF]+/g, "-")
        .replace(/^-|-$/g, "") || "Patient";
      const filename = `Prescription-${prescription.rxNumber}-${safeName}.pdf`;

      await html2pdf()
        .set({
          margin: 10,
          filename,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(sheetRef.current)
        .save();

      showToast(t("rx.pdfSuccess"), "success");
    } catch {
      showToast(t("rx.pdfError"), "error");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-lg">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{t("rx.sampleBanner")}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Printer className="w-4 h-4" />}
            onClick={handlePrint}
          >
            {t("rx.printBtn")}
          </Button>
          <Button
            variant="teal"
            size="sm"
            disabled={downloading}
            icon={downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            onClick={handleDownloadPdf}
          >
            {downloading ? t("rx.generatingPdf") : t("rx.downloadPdfBtn")}
          </Button>
        </div>
      </div>

      {/* Forced light A4 prescription document even in dark mode */}
      <div
        ref={sheetRef}
        className="rx-print-sheet bg-white text-slate-900 border border-slate-200 rounded-xl shadow-sm p-6 sm:p-10 max-w-[794px] mx-auto"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-teal-700">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex w-8 h-8 rounded-lg bg-teal-700 text-white font-bold items-center justify-center text-sm">
                SS
              </span>
              <div>
                <h1 className="text-lg font-bold text-slate-900 leading-tight">
                  {t("app.name")} · {lang === "bn" ? "ডিজিটাল প্রেসক্রিপশন" : "Digital Tele-Prescription"}
                </h1>
                <p className="text-xs text-slate-500">{t("app.tagline")}</p>
              </div>
            </div>
            <div className="mt-3 text-xs text-slate-600 font-mono">
              {t("rx.rxNumber")}: <strong className="text-slate-900">{prescription.rxNumber}</strong> ·{" "}
              {t("app.date")}: {formatDate(prescription.createdAt, lang)}
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-base font-bold text-slate-900">
              {doctor ? (lang === "bn" ? doctor.nameBn : doctor.name) : "Specialist Physician"}
            </p>
            <p className="text-xs font-medium text-teal-800">
              {doctor ? (lang === "bn" ? doctor.specialtyBn : doctor.specialty) : ""}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">{doctor?.degrees}</p>
            <p className="text-xs font-mono text-slate-600 mt-0.5">
              {t("rx.regNo")}: {prescription.doctorRegNo}
            </p>
          </div>
        </div>

        {/* Patient metadata strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 px-4 my-5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="block text-slate-500">{t("rx.patientDetails")}</span>
            <span className="font-semibold text-slate-900">{prescription.patientNameSnapshot}</span>
          </div>
          <div>
            <span className="block text-slate-500">{t("auth.age")} / {lang === "bn" ? "লিঙ্গ" : "Gender"}</span>
            <span className="font-semibold text-slate-900">
              {t("rx.ageYears", { age: formatNumber(prescription.patientAgeSnapshot, lang) })} · {genderLabel}
            </span>
          </div>
          <div>
            <span className="block text-slate-500">{t("app.phone")}</span>
            <span className="font-mono font-medium text-slate-900">
              {lang === "bn" ? formatNumber(prescription.patientPhoneSnapshot || "-", lang) : prescription.patientPhoneSnapshot || "-"}
            </span>
          </div>
          <div>
            <span className="block text-slate-500">{t("rx.followUp")}</span>
            <span className="font-semibold text-slate-900">
              {prescription.followUpDate ? formatDate(prescription.followUpDate, lang) : t("app.none")}
            </span>
          </div>
        </div>

        {/* Symptoms & Diagnosis */}
        {(prescription.diagnosis || prescription.symptomsSnapshot) && (
          <div className="mb-5 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t("rx.symptomsDx")}
            </h2>
            <div className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 space-y-1">
              {prescription.diagnosis && (
                <p className="font-semibold text-slate-900">
                  {t("rx.diagnosisLabel")}:{" "}
                  {lang === "bn" && prescription.diagnosisBn
                    ? prescription.diagnosisBn
                    : prescription.diagnosis}
                </p>
              )}
              {prescription.symptomsSnapshot && (
                <p className="text-xs text-slate-600">{prescription.symptomsSnapshot}</p>
              )}
            </div>
          </div>
        )}

        {/* Rx Table */}
        <div className="mb-6">
          <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
            <span className="font-serif text-lg text-teal-700">℞</span>
            <span>{t("rx.rxTableTitle")}</span>
          </h2>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">{t("rx.medicineCol")}</th>
                  <th className="py-2.5 px-3">{t("rx.dosageCol")}</th>
                  <th className="py-2.5 px-3 text-right">{t("rx.durationCol")}</th>
                </tr>
              </thead>
              <tbody>
                {prescription.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100 last:border-b-0">
                    <td className="py-2.5 px-3 text-slate-500 font-mono text-xs">
                      {formatNumber(idx + 1, lang)}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{item.medicine}</td>
                    <td className="py-2.5 px-3 text-slate-700">{item.dosage}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700 whitespace-nowrap">
                      {formatNumber(item.days, lang)} {t("doctor.daysLabel").toLowerCase()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Diagnostic Tests & Medical Advice */}
        <div className="grid sm:grid-cols-2 gap-5 mb-6">
          <div className="border border-slate-200 rounded-lg p-3.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              {t("rx.testsAdvised")}
            </h2>
            {tests.length === 0 ? (
              <p className="text-xs text-slate-500">{t("app.none")}</p>
            ) : (
              <ul className="space-y-1 text-sm text-slate-800 list-disc list-inside">
                {tests.map((tc) => (
                  <li key={tc.id}>{lang === "bn" ? tc.nameBn : tc.name}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="border border-slate-200 rounded-lg p-3.5 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t("rx.adviceSection")}
            </h2>
            <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {(lang === "bn" && prescription.adviceBn ? prescription.adviceBn : prescription.advice) || t("app.none")}
            </p>
            {(prescription.followUpPlan || prescription.followUpPlanBn) && (
              <p className="text-xs text-slate-700 pt-2 border-t border-slate-100">
                <strong className="text-slate-900">{t("rx.followUpPlan")}:</strong>{" "}
                {lang === "bn" && prescription.followUpPlanBn
                  ? prescription.followUpPlanBn
                  : prescription.followUpPlan}
              </p>
            )}
          </div>
        </div>

        {/* Optional Doctor's Notes Box (included only when doctor opted in) */}
        {prescription.includeNotesInPatientCopy && (prescription.clinicalNotes || prescription.clinicalNotesBn) && (
          <div className="mb-6 border border-indigo-200 bg-indigo-50/50 rounded-lg p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-900">
                {t("rx.doctorsNotesBox")}
              </h2>
              {prescription.isSampleSeed && (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded border border-indigo-200 bg-white text-indigo-700">
                  {t("doctor.sampleDataBadge")}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {lang === "bn" && prescription.clinicalNotesBn
                ? prescription.clinicalNotesBn
                : prescription.clinicalNotes}
            </p>
          </div>
        )}

        {/* Footer signature & sample disclaimer */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <p className="text-[11px] text-slate-500 max-w-md">{t("rx.sampleBanner")}</p>
          <div className="sm:text-right">
            <div className="inline-block border-b border-slate-400 px-6 pb-1 font-serif italic text-slate-800 text-sm">
              {doctor?.name ?? "Physician"}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">{t("rx.signature")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
