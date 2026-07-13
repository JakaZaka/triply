import React from "react";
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
    <div className="flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{data.eventName}</h1>
        <p className="text-[rgb(var(--color-text-secondary))]">
          See the best trip dates and tap any day to check exactly who can go.
        </p>
      </div>

      <Heatmap
        counts={data.counts}
        startDate={data.start_date}
        endDate={data.end_date}
        total={data.totalParticipants}
        participants={data.participants}
        bestRange={data.bestRange}
        availableParticipantIdsByDate={data.availableParticipantIdsByDate}
      />

      <ParticipantsList participants={data.participants} />
    </div>
  );
}
