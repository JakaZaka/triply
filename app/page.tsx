import React from "react";
import EventForm from "../components/EventForm";

export default function Home() {
  return (
    <div className="flex flex-col items-center animate-fade-in">
      <div className="text-center max-w-xl mb-10 sm:mb-14 px-2">
        <div className="badge bg-[rgb(var(--color-info-bg))] text-[rgb(var(--color-info))] mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-[rgb(var(--color-info))] animate-pulse" />
          Free & no signup required
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
          Find the{" "}
          <span className="bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            best dates
          </span>{" "}
          for your group
        </h1>
        <p className="text-lg text-[rgb(var(--color-text-secondary))] leading-relaxed">
          Pick a broad date range, share a simple link, and instantly see which
          days work best for everyone.
        </p>
      </div>

      <div className="w-full max-w-lg mx-auto px-2">
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[rgb(var(--color-border))]">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
              +
            </div>
            <div>
              <h2 className="font-semibold text-[rgb(var(--color-text))]">
                New availability poll
              </h2>
              <p className="text-xs text-[rgb(var(--color-text-secondary))]">
                Create and share with your group
              </p>
            </div>
          </div>
          <EventForm />
        </div>
      </div>
    </div>
  );
}