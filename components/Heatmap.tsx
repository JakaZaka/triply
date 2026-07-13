"use client";

import React, { useMemo, useState } from "react";
import { DayContentProps, DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import {
  addMonths,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfMonth,
} from "date-fns";

type Participant = { id: string; name: string; daysAvailable: number };

export default function Heatmap({
  counts,
  startDate,
  endDate,
  total,
  participants,
  bestRange,
  availableParticipantIdsByDate,
}: {
  counts: Record<string, number>;
  startDate: string;
  endDate: string;
  total: number;
  participants: Participant[];
  bestRange: { start: string; end: string; count: number } | null;
  availableParticipantIdsByDate: Record<string, string[]>;
}) {
  const fromDate = parseISO(startDate);
  const toDate = parseISO(endDate);
  const [month, setMonth] = useState(startOfMonth(fromDate));
  const [activeDateKey, setActiveDateKey] = useState<string | null>(null);

  const participantMap = useMemo(
    () => new Map(participants.map((participant) => [participant.id, participant])),
    [participants],
  );

  const activeDate = activeDateKey ? parseISO(activeDateKey) : null;
  const activeAvailableIds = activeDateKey
    ? availableParticipantIdsByDate[activeDateKey] ?? []
    : [];

  const availablePeople = activeAvailableIds
    .map((id) => participantMap.get(id))
    .filter((person): person is Participant => Boolean(person))
    .sort((a, b) => a.name.localeCompare(b.name));

  const unavailablePeople = participants
    .filter((person) => !activeAvailableIds.includes(person.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  function getLevelClassName(count: number) {
    if (total === 0 || count === 0) {
      return "bg-slate-100 text-slate-500";
    }
    const pct = count / total;
    if (pct === 1) return "bg-emerald-500 text-emerald-50";
    if (pct >= 0.75) return "bg-emerald-300 text-emerald-900";
    if (pct >= 0.5) return "bg-amber-300 text-amber-900";
    return "bg-rose-200 text-rose-900";
  }

  function levelForDate(date: Date) {
    const key = format(date, "yyyy-MM-dd");
    const count = counts[key] ?? 0;
    if (total === 0 || count === 0) return "level0";
    const pct = count / total;
    if (pct === 1) return "level4";
    if (pct >= 0.75) return "level3";
    if (pct >= 0.5) return "level2";
    return "level1";
  }

  const bestRangeText = bestRange
    ? `${format(parseISO(bestRange.start), "MMMM d")} - ${format(parseISO(bestRange.end), "MMMM d")}`
    : null;

  const canGoPrev = isAfter(month, startOfMonth(fromDate));
  const canGoNext = isBefore(startOfMonth(month), startOfMonth(toDate));

  function getLevelStyles(level: string) {
    if (level === "level4") {
      return { backgroundColor: "#047857", color: "#ecfdf5" };
    }
    if (level === "level3") {
      return { backgroundColor: "#6ee7b7", color: "#064e3b" };
    }
    if (level === "level2") {
      return { backgroundColor: "#facc15", color: "#422006" };
    }
    if (level === "level1") {
      return { backgroundColor: "#fca5a5", color: "#7f1d1d" };
    }
    return { backgroundColor: "#e2e8f0", color: "#475569" };
  }

  return (
    <div className="space-y-4">
      <div className="card p-4 sm:p-6 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-1">
          🔥 Best availability
        </p>
        {bestRangeText ? (
          <>
            <h3 className="text-xl sm:text-2xl font-semibold text-emerald-950">
              {bestRangeText}
            </h3>
            <p className="text-sm text-emerald-800 mt-1">
              {bestRange?.count}/{total} friends available
            </p>
          </>
        ) : (
          <p className="text-sm text-emerald-800">
            No availability submissions yet. Share the poll to get responses.
          </p>
        )}
      </div>

      <div className="card p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-semibold">Calendar heatmap</h3>
          <button
            type="button"
            onClick={() => bestRange && setMonth(startOfMonth(parseISO(bestRange.start)))}
            disabled={!bestRange}
            className="btn !py-1.5 !px-2.5 text-xs"
          >
            Jump to best
          </button>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMonth((curr) => addMonths(curr, -1))}
            disabled={!canGoPrev}
            className="btn !py-2 !px-3"
          >
            Prev
          </button>
          <p className="font-semibold">{format(month, "MMMM yyyy")}</p>
          <button
            type="button"
            onClick={() => setMonth((curr) => addMonths(curr, 1))}
            disabled={!canGoNext}
            className="btn !py-2 !px-3"
          >
            Next
          </button>
        </div>

        <DayPicker
          mode="single"
          selected={activeDate ?? undefined}
          onSelect={(day) => {
            if (!day) return;
            if (isBefore(day, fromDate) || isAfter(day, toDate)) return;
            setActiveDateKey(format(day, "yyyy-MM-dd"));
          }}
          month={month}
          onMonthChange={setMonth}
          fromDate={fromDate}
          toDate={toDate}
          fixedWeeks
          showOutsideDays
          modifiers={{
            level0: (date) => levelForDate(date) === "level0",
            level1: (date) => levelForDate(date) === "level1",
            level2: (date) => levelForDate(date) === "level2",
            level3: (date) => levelForDate(date) === "level3",
            level4: (date) => levelForDate(date) === "level4",
          }}
          modifiersStyles={{
            level0: getLevelStyles("level0"),
            level1: getLevelStyles("level1"),
            level2: getLevelStyles("level2"),
            level3: getLevelStyles("level3"),
            level4: getLevelStyles("level4"),
          }}
          classNames={{
            months: "w-full",
            month: "w-full",
            table: "w-full border-collapse",
            head_row: "grid grid-cols-7",
            row: "grid grid-cols-7 mt-1.5",
            cell: "p-0.5",
            head_cell:
              "text-[11px] font-semibold uppercase tracking-wide text-[rgb(var(--color-text-secondary))] text-center py-1",
            day: "w-full h-[46px] rounded-xl font-semibold text-sm relative border border-black/5",
            day_today: "ring-2 ring-[rgb(var(--color-info))]/40",
            day_outside: "opacity-35",
            day_selected: "ring-2 ring-offset-1 ring-[rgb(var(--color-text))] scale-[1.02]",
            nav: "hidden",
            caption: "hidden",
          }}
          components={{
            DayContent: ({ date }: DayContentProps) => {
              const key = format(date, "yyyy-MM-dd");
              const count = counts[key] ?? 0;
              return (
                <div className="flex h-full w-full flex-col items-center justify-center leading-none">
                  <span>{format(date, "d")}</span>
                  <span className="text-[10px] opacity-85 mt-1">{total ? `${count}/${total}` : "0"}</span>
                </div>
              );
            },
          }}
        />

        <div className="flex flex-wrap gap-2 text-xs">
          {[0, Math.ceil(total * 0.25), Math.ceil(total * 0.5), Math.ceil(total * 0.75), total]
            .filter((value, index, arr) => index === 0 || value !== arr[index - 1])
            .map((value) => (
              <span
                key={value}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${getLevelClassName(value)}`}
              >
                <span className="h-2 w-2 rounded-full bg-current opacity-70" />
                {value}/{total || 0}
              </span>
            ))}
        </div>
      </div>

      {activeDate && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center">
          <button
            type="button"
            aria-label="Close details"
            onClick={() => setActiveDateKey(null)}
            className="absolute inset-0 bg-black/45"
          />
          <div className="relative z-10 w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-4 sm:p-5 max-h-[80vh] overflow-y-auto">
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3 sm:hidden" />
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h4 className="text-lg font-semibold">{format(activeDate, "MMMM d")}</h4>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Available ({activeAvailableIds.length}/{total})
                </p>
              </div>
              <button type="button" className="btn !py-1.5 !px-2.5" onClick={() => setActiveDateKey(null)}>
                Close
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 mb-2">
                  Available
                </p>
                {availablePeople.length ? (
                  <ul className="space-y-1.5">
                    {availablePeople.map((person) => (
                      <li key={person.id} className="text-sm">✓ {person.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">No one is available.</p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-rose-700 mb-2">
                  Unavailable
                </p>
                {unavailablePeople.length ? (
                  <ul className="space-y-1.5">
                    {unavailablePeople.map((person) => (
                      <li key={person.id} className="text-sm">✕ {person.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    Everyone can make it.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
