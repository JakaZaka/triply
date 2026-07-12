import React from "react";
import { format } from "date-fns";
import { notFound } from "next/navigation";
import MultiDatePicker from "../../../components/MultiDatePicker";
import ShareCard from "../../../components/ShareCard";
import { createSupabaseServerClient } from "../../../lib/supabaseServer";

export default async function EventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const supabaseServer = createSupabaseServerClient();
  const { data: event, error } = await supabaseServer
    .from("events")
    .select("*")
    .eq("id", eventId)
    .single();

  if (error || !event) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{event.name}</h1>
        <p className="text-gray-600">
          Mark one or more date ranges you can attend between{" "}
          {format(new Date(event.start_date), "MMM d, yyyy")} and{" "}
          {format(new Date(event.end_date), "MMM d, yyyy")}.
        </p>
      </div>
      <ShareCard eventId={eventId} />
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="font-medium mb-2">Your availability</h2>
        <MultiDatePicker
          eventId={eventId}
          startDate={event.start_date}
          endDate={event.end_date}
        />
      </div>
    </div>
  );
}
