import Link from "next/link";
import { CalendarCheck2, Check } from "lucide-react";

import { RuleHint } from "@/components/gamification/rule-hint";
import { cn } from "@/lib/utils/cn";
import type { StreakSummary } from "@/lib/gamification/streak";

type StreakCardProps = {
  streak: StreakSummary;
};

export function StreakCard({ streak }: StreakCardProps) {
  const { currentStreak, bestStreak, week } = streak;

  return (
    <section
      aria-labelledby="streak-heading"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="streak-heading"
          className="flex items-center gap-1.5 text-sm font-medium text-muted"
        >
          <CalendarCheck2 aria-hidden="true" className="size-4" />
          Study streak
          <RuleHint label="How study streaks work">
            <p>
              A study day needs at least one graded answer: a checked practice
              answer, or an answer included in a submitted quiz or exam. Opening
              notes, selecting an option without checking it, or submitting with
              no answers does not count.
            </p>
            <p className="mt-2">
              Your current streak counts consecutive study days ending today, or
              ending yesterday if you have not studied yet today. Each local
              calendar day counts once, however much you do.
            </p>
            <p className="mt-2 text-muted">
              Missing a full day resets the current streak to 0; your best
              streak, XP and achievements stay.{" "}
              <Link
                href="/gamification"
                className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                How it works
              </Link>
            </p>
          </RuleHint>
        </h2>

        <span className="text-xs tabular-nums text-muted">
          Best: {bestStreak} {bestStreak === 1 ? "day" : "days"}
        </span>
      </div>

      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">
          {currentStreak}
        </span>
        <span className="text-sm text-muted">
          {currentStreak === 1 ? "day in a row" : "days in a row"}
        </span>
      </p>

      <ol
        aria-label="Study activity this week"
        className="mt-5 grid grid-cols-7 gap-1.5"
      >
        {week.map((day) => (
          <li key={day.dayKey} className="flex flex-col items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "text-xs font-medium",
                day.isToday ? "text-foreground" : "text-muted",
              )}
            >
              {day.label}
            </span>

            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full border transition-colors",
                day.isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-transparent",
                !day.isActive && day.isToday && "border-primary/60",
                day.isFuture && "border-dashed opacity-60",
              )}
            >
              {day.isActive ? (
                <Check aria-hidden="true" className="size-3.5" />
              ) : null}
            </span>

            <span className="sr-only">
              {day.fullLabel}:{" "}
              {day.isFuture
                ? "upcoming"
                : day.isActive
                  ? "studied"
                  : "no activity"}
              {day.isToday ? ", today" : ""}
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-4 text-xs leading-5 text-muted">
        {currentStreak > 0
          ? "Missing a day resets the current streak, but never removes your best streak or earned achievements."
          : "Grade at least one question on any day to start a streak. One checked answer is enough."}
      </p>
    </section>
  );
}
