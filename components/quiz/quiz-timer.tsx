"use client";

import { useEffect, useRef, useState } from "react";
import { formatClock, remainingSeconds } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const WARNING_THRESHOLD_SECONDS = 300;

type QuizTimerProps = {
  deadlineAt: string;
  onExpire: () => void;
};

export function QuizTimer({ deadlineAt, onExpire }: QuizTimerProps) {
  const [remaining, setRemaining] = useState(() => remainingSeconds(deadlineAt));
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const tick = () => setRemaining(remainingSeconds(deadlineAt));
    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [deadlineAt]);

  const hasExpired = remaining <= 0;
  useEffect(() => {
    if (hasExpired) onExpireRef.current();
  }, [hasExpired]);

  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-2 text-right",
        remaining <= WARNING_THRESHOLD_SECONDS ? "border-danger/40 bg-danger-soft text-danger" : "border-border bg-background text-foreground",
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Time remaining</p>
      <p aria-label={`Time remaining ${formatClock(remaining)}`} className="text-xl font-semibold tabular-nums">
        {formatClock(remaining)}
      </p>
    </div>
  );
}
