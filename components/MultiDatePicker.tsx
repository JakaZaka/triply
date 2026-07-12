"use client";

import React, { useMemo, useState } from "react";
import { DateRange, DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { eachDayOfInterval, format, isAfter, isEqual } from "date-fns";

type AvailabilityRange = {
  id: string;
  from: Date;
  to: Date;
};

function normalizeRange(from: Date, to: Date) {
  if (isAfter(from, to)) {
    return { from: to, to: from };
  }
  return { from, to };
}

export default function MultiDatePicker({
  eventId,
  startDate,
  endDate,
}: {
  eventId: string;
  startDate: string;
  endDate: string;
}) {
  const [ranges, setRanges] = useState<AvailabilityRange[]>([]);
  const [draftRange, setDraftRange] = useState<DateRange | undefined>();
  const [editingRangeId, setEditingRangeId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fromDate = new Date(startDate);
  const toDate = new Date(endDate);

  function addOrUpdateRange(nextRange: DateRange | undefined) {
    setDraftRange(nextRange);
    if (!nextRange?.from || !nextRange?.to) return;

    const normalized = normalizeRange(nextRange.from, nextRange.to);

    if (editingRangeId) {
      setRanges((prev) =>
        prev.map((range) =>
          range.id === editingRangeId
            ? { ...range, from: normalized.from, to: normalized.to }
            : range,
        ),
      );
      setEditingRangeId(null);
    } else {
      setRanges((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          from: normalized.from,
          to: normalized.to,
        },
      ]);
    }

    setDraftRange(undefined);
  }

  function removeRange(id: string) {
    setRanges((prev) => prev.filter((range) => range.id !== id));
    if (editingRangeId === id) {
      setEditingRangeId(null);
      setDraftRange(undefined);
    }
  }

  function startEditing(range: AvailabilityRange) {
    setEditingRangeId(range.id);
    setDraftRange({ from: range.from, to: range.to });
  }

  function cancelEditing() {
    setEditingRangeId(null);
    setDraftRange(undefined);
  }

  const sortedRanges = useMemo(
    () => [...ranges].sort((a, b) => a.from.getTime() - b.from.getTime()),
    [ranges],
  );

  const selectedDates = useMemo(() => {
    const unique = new Map<string, Date>();
    for (const range of ranges) {
      const days = eachDayOfInterval({ start: range.from, end: range.to });
      for (const day of days) {
        unique.set(format(day, "yyyy-MM-dd"), day);
      }
    }
    return Array.from(unique.values()).sort((a, b) => a.getTime() - b.getTime());
  }, [ranges]);

  const selectedKeys = useMemo(
    () => new Set(selectedDates.map((day) => format(day, "yyyy-MM-dd"))),
    [selectedDates],
  );

  function formatRangeLabel(range: AvailabilityRange) {
    if (isEqual(range.from, range.to)) return format(range.from, "MMM d");
    if (range.from.getFullYear() === range.to.getFullYear()) {
      if (range.from.getMonth() === range.to.getMonth()) {
        return `${format(range.from, "MMM d")} - ${format(range.to, "d")}`;
      }
      return `${format(range.from, "MMM d")} - ${format(range.to, "MMM d")}`;
    }
    return `${format(range.from, "MMM d, yyyy")} - ${format(range.to, "MMM d, yyyy")}`;
  }

  async function save() {
    if (!name) return alert("Enter your name");
    if (ranges.length === 0)
      return alert("Add at least one date range you can attend");

    setSaving(true);
    try {
      const dates = Array.from(selectedKeys.values()).sort();
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId, name, dates }),
      });

      const data = await res.json();
      if (data.ok) setSaved(true);
      else alert(data.error || "Error");
    } catch {
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <div className="text-center py-10 animate-fade-in">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-[rgb(var(--color-success-bg))]">
          <svg
            className="w-8 h-8 text-[rgb(var(--color-success))]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold mb-1">Availability saved!</h3>
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">
          Thanks, {name}! Your response has been recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="label">Your name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="John Doe"
          className="input"
        />
      </div>

      <div className="rounded-xl border border-[rgb(var(--color-border))] p-3 sm:p-4 bg-[rgb(var(--color-bg))] space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold">Select availability ranges</p>
          <p className="text-xs text-[rgb(var(--color-text-secondary))]">
            Tap a start date, then an end date. The range is added automatically.
          </p>
          <p className="text-xs text-[rgb(var(--color-text-secondary))]">
            Window: {format(fromDate, "MMM d")} - {format(toDate, "MMM d")}
          </p>
          {editingRangeId && (
            <p className="text-xs font-medium text-[rgb(var(--color-info))]">
              Editing range: choose new start and end dates.
            </p>
          )}
        </div>

        <DayPicker
          mode="range"
          selected={draftRange}
          onSelect={addOrUpdateRange}
          fromDate={fromDate}
          toDate={toDate}
          numberOfMonths={1}
          modifiers={{ committed: (day) => selectedKeys.has(format(day, "yyyy-MM-dd")) }}
          modifiersStyles={{
            committed: {
              backgroundColor: "rgb(var(--color-success-bg))",
              color: "rgb(var(--color-success))",
              fontWeight: 600,
            },
          }}
        />

        {editingRangeId && (
          <button
            type="button"
            onClick={cancelEditing}
            className="btn w-full !py-2.5"
          >
            Cancel editing
          </button>
        )}
      </div>

      <div className="rounded-xl p-3.5 bg-[rgb(var(--color-info-bg))] border border-[rgb(var(--color-info))]/20">
        <p className="text-sm text-[rgb(var(--color-info))]">
          <span className="font-semibold">Fast flow:</span> tap start + end for each
          trip window, then save.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="btn btn-success w-full sm:w-auto !py-2.5"
        >
          {saving ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            "Save my availability"
          )}
        </button>

        <span className="text-sm font-medium text-[rgb(var(--color-text-secondary))] text-center sm:text-right">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold bg-[rgb(var(--color-border))] mr-1.5">
            {selectedDates.length}
          </span>
          {selectedDates.length === 1 ? "date" : "dates"} selected
        </span>
      </div>

      {sortedRanges.length > 0 && (
        <div className="p-3 rounded-xl border border-[rgb(var(--color-border))] animate-fade-in">
          <p className="text-xs text-[rgb(var(--color-text-secondary))] mb-2 font-semibold uppercase tracking-wider">
            ✓ Your availability
          </p>
          <div className="space-y-2">
            {sortedRanges.map((range) => (
              <div
                key={range.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[rgb(var(--color-border))] p-2.5"
              >
                <p className="text-sm font-medium">{formatRangeLabel(range)}</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEditing(range)}
                    className="btn !py-1.5 !px-2.5"
                    aria-label={`Edit ${formatRangeLabel(range)}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRange(range.id)}
                    className="btn !py-1.5 !px-2.5"
                    aria-label={`Remove ${formatRangeLabel(range)}`}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
