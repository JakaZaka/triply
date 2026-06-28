import React from "react";
import { format } from "date-fns";
import { headers } from "next/headers";
import ParticipantsList from "../../../../components/ParticipantsList";
import Heatmap from "../../../../components/Heatmap";

async function fetchResults(eventId: string) {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const res = await fetch(
    `${protocol}://${host}/api/events/${eventId}/results`,
    {
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch event results: ${res.status}`);
  }

  return res.json();
}

export default async function Results({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const data = await fetchResults(eventId);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{data.eventName} results</h1>
        <p className="text-gray-600">
          These are the dates that work for the most people in the candidate
          range.
        </p>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-medium mb-3">Best dates</h2>
        {data.topDates?.length ? (
          <div className="grid gap-2">
            {data.topDates.map(
              (date: { date: string; count: number; percent: number }) => (
                <div
                  key={date.date}
                  className="flex items-center justify-between border-b last:border-b-0 pb-2 last:pb-0"
                >
                  <span>{format(new Date(date.date), "EEE, MMM d, yyyy")}</span>
                  <span className="font-medium">
                    {date.count}/{data.totalParticipants} people ({date.percent}
                    %)
                  </span>
                </div>
              ),
            )}
          </div>
        ) : (
          <p className="text-gray-600">
            No availability has been submitted yet.
          </p>
        )}
      </div>
      <ParticipantsList participants={data.participants} />
      <Heatmap
        counts={data.counts}
        startDate={data.start_date}
        endDate={data.end_date}
        total={data.totalParticipants}
      />
      <div className="bg-white p-4 rounded shadow">
        <strong>Best consecutive range:</strong>{" "}
        {data.bestRange ? (
          <>
            {data.bestRange.start} - {data.bestRange.end} (
            {data.bestRange.count}/{data.totalParticipants} people)
          </>
        ) : (
          "No submissions yet"
        )}
      </div>
    </div>
  );
}
