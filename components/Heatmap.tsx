import React from "react";
import { format } from "date-fns";

export default function Heatmap({
  counts,
  startDate,
  endDate,
  total,
}: {
  counts: Record<string, number>;
  startDate: string;
  endDate: string;
  total: number;
}) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days: Date[] = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1))
    days.push(new Date(d));

  function getColor(c: number) {
    if (total === 0) return "bg-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))]";
    const pct = c / total;
    if (c === total)
      return "bg-emerald-400 text-emerald-900 ring-2 ring-emerald-500/40 dark:bg-emerald-500 dark:text-emerald-950 dark:ring-emerald-400/40";
    if (pct >= 0.75)
      return "bg-emerald-300 text-emerald-800 dark:bg-emerald-600 dark:text-emerald-100";
    if (pct >= 0.5)
      return "bg-lime-300 text-lime-800 dark:bg-lime-600 dark:text-lime-100";
    if (pct >= 0.25)
      return "bg-amber-200 text-amber-800 dark:bg-amber-600 dark:text-amber-100";
    if (c > 0)
      return "bg-orange-200 text-orange-800 dark:bg-orange-600 dark:text-orange-100";
    return "bg-[rgb(var(--color-border))/0.5] text-[rgb(var(--color-text-secondary))] dark:bg-slate-700";
  }

  return (
    <div className="card p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold">Availability overview</h3>
        <div className="flex items-center gap-2 text-xs text-[rgb(var(--color-text-secondary))]">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[rgb(var(--color-border))/0.5]" /> 0
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-orange-200 dark:bg-orange-600" /> Few
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-amber-200 dark:bg-amber-600" /> Some
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-lime-300 dark:bg-lime-600" /> Most
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-400 dark:bg-emerald-500" /> All
          </span>
        </div>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((d) => {
          const key = d.toISOString().slice(0, 10);
          const c = counts[key] || 0;
          const pct = total ? Math.round((c / total) * 100) : 0;
          return (
            <div
              key={key}
              className={`${getColor(c)} p-1.5 sm:p-2 text-center text-xs sm:text-sm rounded-lg transition-all hover:scale-105 cursor-default`}
              title={`${format(d, "MMM d, yyyy")}: ${c}/${total} (${pct}%)`}
            >
              <div className="font-semibold leading-tight">{format(d, "d")}</div>
              <div className="text-[10px] sm:text-xs opacity-70 leading-tight hidden sm:block">
                {format(d, "MMM")}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
