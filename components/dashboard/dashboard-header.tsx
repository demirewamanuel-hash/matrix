import Link from "next/link";
import { CircleHelp, Flame } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { formatLongDate } from "@/lib/utils/format";
import type { DashboardSummary } from "@/lib/gamification/dashboard-summary";

function greetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

function motivationMessage(summary: DashboardSummary): string {
  const { stats, streak, dailyGoals } = summary;

  if (stats.topicsCompleted === 0 && stats.questionsAnswered === 0) {
    return "Your first topic is a great place to start. Notes, practice questions and exams are ready when you are.";
  }

  if (dailyGoals.allMet) {
    return "Today's goals are complete. Anything else you practise now is a bonus.";
  }

  if (streak.studiedToday) {
    return "You have already studied today, so your streak is safe. Keep going at your own pace.";
  }

  if (streak.currentStreak > 0) {
    return `You are on a ${streak.currentStreak}-day study streak. One focused session today keeps it going.`;
  }

  return "Pick up where you left off — steady practice is what moves your score.";
}

type DashboardHeaderProps = {
  summary: DashboardSummary;
  now: Date;
};

export function DashboardHeader({ summary, now }: DashboardHeaderProps) {
  const { streak } = summary;
  const streakLabel =
    streak.currentStreak > 0
      ? `${streak.currentStreak}-day streak`
      : "Start a streak";

  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-2">
        <p className="text-sm font-medium text-muted">{formatLongDate(now)}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {greetingForHour(now.getHours())}
          </h1>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-foreground">
            <Flame
              aria-hidden="true"
              className={
                streak.studiedToday ? "size-3.5 text-accent" : "size-3.5 text-muted"
              }
            />
            {streakLabel}
          </span>
        </div>

        <p className="max-w-2xl text-pretty leading-6 text-muted">
          {motivationMessage(summary)}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap gap-3">
        <Link href="/study" className={buttonClasses("primary")}>
          Start studying
        </Link>

        <Link href="/exam-practice" className={buttonClasses("secondary")}>
          Take an exam
        </Link>

        <Link href="/gamification" className={buttonClasses("ghost")}>
          <CircleHelp aria-hidden="true" className="size-4" />
          How it works
        </Link>
      </div>
    </header>
  );
}
