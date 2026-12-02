import React from "react";
import { useT } from "../i18n/useT";
import { Rating } from "../types";
import { formatNumber } from "../utils/format";

interface RatingBreakdownProps {
  reviews: Rating[];
}

export const RatingBreakdown: React.FC<RatingBreakdownProps> = ({ reviews }) => {
  const { lang } = useT();

  const breakdown = [5, 4, 3, 2, 1].map((bucket) => {
    const count = reviews.filter((r) => Math.min(5, Math.max(1, Math.round(r.stars))) === bucket).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { bucket, count, pct };
  });

  return (
    <div className="space-y-1.5">
      {breakdown.map((row) => (
        <div key={row.bucket} className="flex items-center gap-3 text-xs">
          <span className="w-9 font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            {formatNumber(row.bucket, lang)} ★
          </span>
          <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{ width: `${row.pct}%` }}
            />
          </div>
          <span className="w-8 text-right text-slate-500 dark:text-slate-400 tabular-nums">
            {formatNumber(row.count, lang)}
          </span>
        </div>
      ))}
    </div>
  );
};
