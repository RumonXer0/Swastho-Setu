import React from "react";
import { Check, Circle, XCircle } from "lucide-react";

export interface TimelineStep {
  key: string;
  label: string;
}

interface StatusTimelineProps {
  steps: TimelineStep[];
  currentKey: string;
  cancelledLabel?: string;
  accent?: "teal" | "indigo" | "amber";
}

const ACCENT_BG = {
  teal: "bg-teal-700 border-teal-700 text-white",
  indigo: "bg-indigo-700 border-indigo-700 text-white",
  amber: "bg-amber-600 border-amber-600 text-white",
};

const ACCENT_LINE = {
  teal: "bg-teal-600",
  indigo: "bg-indigo-600",
  amber: "bg-amber-600",
};

export const StatusTimeline: React.FC<StatusTimelineProps> = ({
  steps,
  currentKey,
  cancelledLabel,
  accent = "teal",
}) => {
  if (currentKey === "cancelled") {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs font-medium text-red-800 dark:text-red-300">
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{cancelledLabel ?? "Cancelled"}</span>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.key === currentKey)
  );

  return (
    <ol className="flex flex-wrap items-center gap-y-2 gap-x-1" aria-label="Order progress">
      {steps.map((step, idx) => {
        const done = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <li key={step.key} className="flex items-center">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-semibold shrink-0 ${
                  done
                    ? ACCENT_BG[accent]
                    : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500"
                }`}
              >
                {done ? <Check className="w-3 h-3" aria-hidden="true" /> : <Circle className="w-2 h-2" aria-hidden="true" />}
              </span>
              <span
                className={`text-xs whitespace-nowrap ${
                  isCurrent
                    ? "font-semibold text-slate-900 dark:text-slate-100"
                    : done
                      ? "text-slate-700 dark:text-slate-300"
                      : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span
                className={`mx-2 h-0.5 w-4 sm:w-6 rounded-full ${
                  idx < currentIdx ? ACCENT_LINE[accent] : "bg-slate-200 dark:bg-slate-700"
                }`}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};
