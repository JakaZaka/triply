"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function EventForm() {
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (start && end && start > end) {
      alert("End date must be after the start date");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, start_date: start, end_date: end }),
      });
      const data = await res.json();
      if (data.id) router.push(`/event/${data.id}`);
      else if (data.error) alert(data.error);
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className="label">Trip or event name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Summer trip, weekend meetup..."
          className="input"
          required
        />
      </div>
      <div>
        <label className="label">Possible date range</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs text-[rgb(var(--color-text-secondary))] mb-1.5">
              From
            </span>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="input"
              required
            />
          </div>
          <div>
            <span className="block text-xs text-[rgb(var(--color-text-secondary))] mb-1.5">
              To
            </span>
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="input"
              required
            />
          </div>
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn btn-primary w-full !py-2.5">
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Creating...
          </>
        ) : (
          "Create availability poll"
        )}
      </button>
    </form>
  );
}
