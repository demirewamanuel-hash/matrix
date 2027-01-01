"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { clearAttempts } from "@/lib/attempts/attempt-repository";
import { clearActivity } from "@/lib/gamification/activity-repository";
import { buttonClasses } from "@/components/ui/button";

export function ClearDataPanel() {
  const { mutate } = useSWRConfig();
  const [isConfirming, setIsConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function handleClear() {
    try {
      clearAttempts();
      clearActivity();
      void mutate(() => true);
      setMessage("All attempts and activity history on this device have been removed.");
    } catch {
      setMessage("Attempts could not be removed. Check that browser storage is available.");
    } finally {
      setIsConfirming(false);
    }
  }

  return (
    <section aria-labelledby="clear-data-heading" className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-1">
        <h2 id="clear-data-heading" className="text-lg font-semibold text-foreground">
          Attempt data
        </h2>
        <p className="text-pretty leading-7 text-muted">
          Study progress and exam attempts are stored on this device only. Clearing them cannot be undone.
        </p>
      </div>

      {isConfirming ? (
        <div className="flex flex-wrap gap-3" role="group" aria-label="Confirm clearing attempt data">
          <button type="button" onClick={handleClear} className={buttonClasses("danger")}>
            Yes, clear all attempts
          </button>
          <button type="button" onClick={() => setIsConfirming(false)} className={buttonClasses("secondary")}>
            Cancel
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setIsConfirming(true)} className={buttonClasses("secondary")}>
          Clear attempt data
        </button>
      )}

      {message ? (
        <p role="status" className="text-sm text-muted">
          {message}
        </p>
      ) : null}
    </section>
  );
}
