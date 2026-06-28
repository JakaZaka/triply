import React from "react";

const AVATARS = [
  "from-violet-500 to-purple-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-blue-600",
  "from-fuchsia-500 to-pink-600",
  "from-lime-500 to-green-600",
  "from-sky-500 to-indigo-600",
];

export default function ParticipantsList({
  participants,
}: {
  participants: { id: string; name: string; daysAvailable: number }[];
}) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center gap-2 pb-4 mb-4 border-b border-[rgb(var(--color-border))]">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[rgb(var(--color-info-bg))]">
          <svg className="w-4 h-4 text-[rgb(var(--color-info))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <h3 className="font-semibold">Participants</h3>
        <span className="ml-auto text-xs font-medium text-[rgb(var(--color-text-secondary))] bg-[rgb(var(--color-border))] px-2 py-0.5 rounded-full">
          {participants.length} {participants.length === 1 ? "person" : "people"}
        </span>
      </div>

      {participants.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 bg-[rgb(var(--color-border))]">
            <svg className="w-6 h-6 text-[rgb(var(--color-text-secondary))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className="font-medium text-[rgb(var(--color-text-secondary))]">
            No participants yet
          </p>
          <p className="text-sm text-[rgb(var(--color-text-secondary))/0.7] mt-0.5">
            Share the poll to get responses
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {participants.map((p, idx) => (
            <li
              key={p.id}
              className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-[rgb(var(--color-bg))] hover:bg-[rgb(var(--color-border))] transition-colors duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 bg-gradient-to-br ${AVATARS[idx % AVATARS.length]} rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
                >
                  {p.name.charAt(0).toUpperCase()}
                </span>
                <span className="font-medium text-[rgb(var(--color-text))] truncate">
                  {p.name}
                </span>
              </div>
              <span className="text-sm font-medium text-[rgb(var(--color-text-secondary))] bg-[rgb(var(--color-surface))] px-2.5 py-1 rounded-full border border-[rgb(var(--color-border))] flex-shrink-0 ml-2">
                {p.daysAvailable} {p.daysAvailable === 1 ? "day" : "days"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
