import React, { useId } from "react";
import { useT } from "../i18n/useT";
import { formatNumber, toBnDigits } from "../utils/format";

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  showNumeric?: boolean;
  className?: string;
}

const ICON_SIZE: Record<NonNullable<StarRatingProps["size"]>, string> = {
  sm: "w-3.5 h-3.5",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

const StarGlyph: React.FC<{ fill: "full" | "half" | "empty"; sizeClass: string; gradId: string }> = ({
  fill,
  sizeClass,
  gradId,
}) => {
  const starPath =
    "M12 2.25l2.95 6.08 6.7.97-4.85 4.72 1.15 6.68L12 17.54l-5.95 3.16 1.15-6.68L2.35 9.3l6.7-.97L12 2.25z";
  if (fill === "full") {
    return (
      <svg viewBox="0 0 24 24" className={`${sizeClass} text-amber-500`} aria-hidden="true">
        <path fill="currentColor" d={starPath} />
      </svg>
    );
  }
  if (fill === "empty") {
    return (
      <svg viewBox="0 0 24 24" className={`${sizeClass} text-slate-300 dark:text-slate-600`} aria-hidden="true">
        <path fill="currentColor" d={starPath} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={sizeClass} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="50%" stopColor="currentColor" />
        </linearGradient>
      </defs>
      <path
        className="text-slate-300 dark:text-slate-600"
        fill={`url(#${gradId})`}
        d={starPath}
      />
    </svg>
  );
};

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  count,
  size = "sm",
  showNumeric = true,
  className = "",
}) => {
  const { lang } = useT();
  const baseId = useId();
  const roundedHalf = Math.round(Math.max(0, Math.min(5, rating)) * 2) / 2;
  const formattedRating = lang === "bn" ? toBnDigits(rating.toFixed(1)) : rating.toFixed(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${className}`}
      aria-label={`${rating.toFixed(1)} out of 5 stars${count !== undefined ? `, ${count} reviews` : ""}`}
    >
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((index) => {
          const fill: "full" | "half" | "empty" =
            roundedHalf >= index ? "full" : roundedHalf >= index - 0.5 ? "half" : "empty";
          return (
            <StarGlyph
              key={index}
              fill={fill}
              sizeClass={ICON_SIZE[size]}
              gradId={`${baseId}-s-${index}`}
            />
          );
        })}
      </span>
      {showNumeric && (
        <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
          {formattedRating}
        </span>
      )}
      {count !== undefined && (
        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
          ({formatNumber(count, lang)})
        </span>
      )}
    </span>
  );
};
