"use client";

import React, { useState } from "react";

export default function ShareCard({ eventId }: { eventId: string }) {
  const [copied, setCopied] = useState(false);
  const pollPath = `/event/${eventId}`;
  const resultsUrl = `/event/${eventId}/results`;

  async function copy() {
    try {
      const url =
        typeof window !== "undefined"
          ? `${window.location.origin}${pollPath}`
          : pollPath;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Could not copy link");
    }
  }

  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[rgb(var(--color-info-bg))]">
            <svg className="w-5 h-5 text-[rgb(var(--color-info))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-[rgb(var(--color-text))]">
              Share this poll
            </div>
            <div className="text-sm text-[rgb(var(--color-text-secondary))] truncate">
              {pollPath}
            </div>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <a href={resultsUrl} className="btn btn-ghost !py-2 text-sm">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Results
          </a>
          <button
            onClick={copy}
            className={`btn !py-2 text-sm ${
              copied
                ? "!bg-[rgb(var(--color-success-bg))] !text-[rgb(var(--color-success))]"
                : "btn-primary"
            }`}
          >
            {copied ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                Copy link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
