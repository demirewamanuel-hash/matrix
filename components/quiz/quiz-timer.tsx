"use client";

import { useEffect, useRef, useState } from "react";
import { Clock3, AlertCircle } from "lucide-react";
import { formatClock, remainingSeconds } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const WARNING_THRESHOLD_SECONDS = 300;

type QuizTimerProps = {
  deadlineAt: string;
  onExpire: () => void;
};

export function QuizTimer({ deadlineAt, onExpire }: QuizTimerProps) {
  const [remaining, setRemaining] = useState(() =>
    remainingSeconds(deadlineAt),
  );

  const onExpireRef = useRef(onExpire);
  const hasExpiredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const tick = () => {
      setRemaining(remainingSeconds(deadlineAt));
    };

    tick();

    const intervalId = window.setInterval(tick, 1000);

    return () => window.clearInterval(intervalId);
  }, [deadlineAt]);

  const hasExpired = remaining <= 0;
  const isWarning = remaining > 0 && remaining <= WARNING_THRESHOLD_SECONDS;

  useEffect(() => {
    if (hasExpired && !hasExpiredRef.current) {
      hasExpiredRef.current = true;
      onExpireRef.current();
    }
  }, [hasExpired]);

  useEffect(() => {
    hasExpiredRef.current = false;
  }, [deadlineAt]);

  return (
    <div
      className={cn(
        "flex min-w-[145px] items-center gap-3 rounded-xl border px-4 py-3 transition-colors",
        isWarning
          ? "border-danger/40 bg-danger-soft text-danger"
          : "border-border bg-surface text-foreground",
      )}
    >
      <div
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          isWarning ? "bg-danger/10 text-danger" : "bg-background text-muted",
        )}
      >
        {isWarning ? (
          <AlertCircle aria-hidden="true" className="size-5" />
        ) : (
          <Clock3 aria-hidden="true" className="size-5" />
        )}
      </div>

      <div className="min-w-0">
        <p
          className={cn(
            "text-xs font-semibold uppercase tracking-wide",
            isWarning ? "text-danger" : "text-muted",
          )}
        >
          {hasExpired
            ? "Time expired"
            : isWarning
              ? "Time running low"
              : "Time remaining"}
        </p>

        <p
          aria-label={`Time remaining ${formatClock(remaining)}`}
          className="text-xl font-bold tabular-nums tracking-tight"
        >
          {formatClock(remaining)}
        </p>
      </div>

      {/* Screen reader announcement only when entering warning state */}
      <span className="sr-only" role="status" aria-live="polite">
        {isWarning ? "Five minutes or less remaining." : ""}
      </span>
    </div>
  );
}
