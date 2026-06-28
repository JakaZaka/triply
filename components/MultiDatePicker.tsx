"use client";
import React, { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format } from "date-fns";

export default function MultiDatePicker({
  eventId,
  startDate,
  endDate,
}: {
  eventId: string;
  startDate: string;
  endDate: string;
}) {
  const [selected, setSelected] = useState<Date[]>([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fromDate = new Date(startDate);
  const toDate = new Date(endDate);

  async function save() {
    if (!name) return alert("Enter your name");
    if (selected.length === 0)
      return alert("Select at least one date you can attend");
    setSaving(true);
    try {
      const dates = selected.map((d) => d.toISOString().slice(0, 10));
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
          <svg className="w-8 h-8 text-[rgb(var(--color-success))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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

      <div className="rounded-xl border border-[rgb(var(--color-border))] p-3 sm:p-4 bg-[rgb(var(--color-bg))]">
        <DayPicker
          mode="multiple"
          selected={selected}
          onSelect={(days) => setSelected(days ?? [])}
          fromDate={fromDate}
          toDate={toDate}
        />
      </div>

      <div className="rounded-xl p-3.5 bg-[rgb(var(--color-info-bg))] border border-[rgb(var(--color-info))]/20">
        <p className="text-sm text-[rgb(var(--color-info))]">
          <span className="font-semibold">Tip:</span> Select every date you could go.
          Leave dates unselected if they do not work for you.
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
            {selected.length}
          </span>
          {selected.length === 1 ? "date" : "dates"} selected
        </span>
      </div>

      {selected.length > 0 && (
        <div className="p-3 rounded-xl border border-[rgb(var(--color-border))] animate-fade-in">
          <p className="text-xs text-[rgb(var(--color-text-secondary))] mb-2 font-semibold uppercase tracking-wider">
            Selected dates
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selected.map((date, index) => (
              <span
                key={index}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-[rgb(var(--color-success-bg))] text-[rgb(var(--color-success))]"
              >
                {format(date, "MMM d")}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
