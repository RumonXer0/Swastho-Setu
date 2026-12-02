import React, { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useT } from "../i18n/useT";
import { toBnDigits } from "../utils/format";

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

export const StarInput: React.FC<StarInputProps> = ({ value, onChange, label }) => {
  const { lang, t } = useT();
  const [hoverVal, setHoverVal] = useState<number | null>(null);
  const baseId = useId();
  const displayed = hoverVal ?? value;

  const clampStep = (v: number) => Math.min(5, Math.max(0.5, Math.round(v * 2) / 2));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(clampStep((value || 0) + 0.5));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(clampStep((value || 1) - 0.5));
    } else if (e.key === "Home") {
      e.preventDefault();
      onChange(0.5);
    } else if (e.key === "End") {
      e.preventDefault();
      onChange(5);
    }
  };

  const starPath =
    "M12 2.25l2.95 6.08 6.7.97-4.85 4.72 1.15 6.68L12 17.54l-5.95 3.16 1.15-6.68L2.35 9.3l6.7-.97L12 2.25z";

  const displayText =
    value > 0
      ? t("ratings.starOutOfFive", { stars: lang === "bn" ? toBnDigits(value.toFixed(1)) : value.toFixed(1) })
      : t("ratings.starOutOfFive", { stars: lang === "bn" ? "০.০" : "0.0" });

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</label>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="slider"
          tabIndex={0}
          aria-label={label ?? t("ratings.rateDoctor")}
          aria-valuemin={0.5}
          aria-valuemax={5}
          aria-valuenow={value}
          aria-valuetext={`${value} out of 5 stars`}
          onKeyDown={handleKeyDown}
          onMouseLeave={() => setHoverVal(null)}
          className="inline-flex items-center gap-1 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          {[1, 2, 3, 4, 5].map((index) => {
            const halfVal = index - 0.5;
            const fullVal = index;
            const fill: "full" | "half" | "empty" =
              displayed >= fullVal ? "full" : displayed >= halfVal ? "half" : "empty";
            const gradId = `${baseId}-in-${index}`;

            return (
              <div key={index} className="relative w-9 h-9 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-8 h-8 pointer-events-none" aria-hidden="true">
                  {fill === "half" && (
                    <defs>
                      <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="50%" stopColor="currentColor" />
                      </linearGradient>
                    </defs>
                  )}
                  <path
                    className={
                      fill === "full"
                        ? "text-amber-500"
                        : "text-slate-300 dark:text-slate-600"
                    }
                    fill={
                      fill === "full"
                        ? "currentColor"
                        : fill === "half"
                          ? `url(#${gradId})`
                          : "currentColor"
                    }
                    d={starPath}
                  />
                </svg>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`${halfVal} stars`}
                  onMouseEnter={() => setHoverVal(halfVal)}
                  onClick={() => onChange(halfVal)}
                  className="absolute inset-y-0 left-0 w-1/2 cursor-pointer"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`${fullVal} stars`}
                  onMouseEnter={() => setHoverVal(fullVal)}
                  onClick={() => onChange(fullVal)}
                  className="absolute inset-y-0 right-0 w-1/2 cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Decrease rating by 0.5"
            onClick={() => onChange(clampStep((value || 1) - 0.5))}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="min-w-[64px] text-center text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {displayText}
          </span>
          <button
            type="button"
            aria-label="Increase rating by 0.5"
            onClick={() => onChange(clampStep((value || 0) + 0.5))}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
