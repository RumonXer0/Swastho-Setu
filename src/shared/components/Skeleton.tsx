import React from "react";

export const SkeletonList: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 animate-pulse">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
              <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-2/3" />
            </div>
            <div className="h-7 bg-slate-100 dark:bg-slate-800 rounded-md w-20" />
          </div>
        </div>
      ))}
    </div>
  );
};
