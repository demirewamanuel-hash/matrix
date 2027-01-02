import Link from "next/link";
import { BarChart3, Zap } from "lucide-react";

import { RuleHint } from "@/components/gamification/rule-hint";
import { cn } from "@/lib/utils/cn";
import type {
  WeeklyXpDay,
  WeeklyXpSummary,
} from "@/lib/gamification/weekly-xp";

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

function weekRangeLabel(days: readonly WeeklyXpDay[]): string {
  const first = days[0]?.date;
  const last = days[days.length - 1]?.date;
  if (!first || !last) return "This week";

  return `${dayFormatter.format(first)} – ${dayFormatter.format(last)}`;
}

type WeeklyXpCardProps = {
  weeklyXp: WeeklyXpSummary;
};

export function WeeklyXpCard({ weeklyXp }: WeeklyXpCardProps) {
  const { days, totalXp, maxDayXp, activeDays, bestDay } = weeklyXp;
  const scaleMax = Math.max(maxDayXp, 1);

  return (
    <section
      aria-labelledby="weekly-xp-heading"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="weekly-xp-heading"
          className="flex items-center gap-1.5 text-sm font-medium text-muted"
        >
          <BarChart3 aria-hidden="true" className="size-4" />
          Weekly XP
          <RuleHint label="How weekly XP is counted">
            <p>
              XP is credited to the local day each answer was graded or each
              qualifying quiz or exam was submitted. The week runs Monday to
              Sunday and uses the same XP rules as your level card.
            </p>
            <p className="mt-2">
              Opening a page, re-checking the same question in one attempt, or
              revisiting results never adds XP.
            </p>
            <p className="mt-2 text-muted">
              <Link
                href="/gamification"
                className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                How it works
              </Link>
            </p>
          </RuleHint>
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs tabular-nums text-muted">
            {weekRangeLabel(days)}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground">
            <Zap aria-hidden="true" className="size-3.5 text-accent" />
            {totalXp.toLocaleString("en-GB")} XP this week
          </span>
        </div>
      </div>

      <ol
        aria-label="XP earned each day this week"
        className="mt-5 grid grid-cols-7 gap-2 sm:gap-3"
      >
        {days.map((day) => {
          const heightPercent =
            day.xp > 0
              ? Math.max(8, Math.round((day.xp / scaleMax) * 100))
              : 0;

          return (
            <li key={day.dayKey} className="flex min-w-0 flex-col items-center">
              <div
                aria-hidden="true"
                className="flex h-36 w-full flex-col items-center justify-end gap-1.5"
              >
                <span
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    day.isToday ? "text-primary" : "text-foreground",
                  )}
                >
                  {day.xp > 0 ? day.xp : ""}
                </span>

                <div className="flex h-28 w-full items-end justify-center">
                  {day.xp > 0 ? (
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={cn(
                        "w-full max-w-14 rounded-t-md",
                        day.isToday ? "bg-primary" : "bg-primary/40",
                      )}
                    />
                  ) : (
                    <div
                      className={cn(
                        "h-0.5 w-full max-w-14 rounded-full",
                        day.isFuture ? "bg-border/60" : "bg-border",
                      )}
                    />
                  )}
                </div>
              </div>

              <span
                aria-hidden="true"
                className={cn(
                  "mt-2 text-xs font-medium",
                  day.isToday ? "text-foreground" : "text-muted",
                )}
              >
                {day.label}
              </span>

              <span
                aria-hidden="true"
                className="text-xs tabular-nums text-muted"
              >
                {day.date.getDate()}
              </span>

              <span className="sr-only">
                {day.fullLabel}: {day.xp} XP
                {day.isToday ? ", today" : ""}
                {day.isFuture ? ", upcoming" : ""}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-xs leading-5 text-muted">
        {totalXp > 0 && bestDay
          ? `Best day: ${bestDay.fullLabel} with ${bestDay.xp} XP. Studied on ${activeDays} of 7 days this week. XP comes from completed topics, graded questions and finished exams.`
          : "No XP yet this week. Finish a topic, check practice questions or complete an exam to start the chart."}
      </p>
    </section>
  );
}
