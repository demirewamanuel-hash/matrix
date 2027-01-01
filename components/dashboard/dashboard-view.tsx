"use client";

import { useMemo } from "react";

import { useAttempts } from "@/hooks/use-attempts";
import { useActivityEvents } from "@/hooks/use-activity";
import {
  persistGoalTargets,
  useGoalTargets,
} from "@/hooks/use-goal-targets";
import { DEFAULT_DAILY_GOAL_TARGETS } from "@/lib/gamification/daily-goals";
import {
  buildDashboardSummary,
  type DashboardSubject,
  type DashboardTotals,
} from "@/lib/gamification/dashboard-summary";
import { AchievementsCard } from "@/components/dashboard/achievements-card";
import { ContinueStudying } from "@/components/dashboard/continue-studying";
import { DailyGoalsCard } from "@/components/dashboard/daily-goals-card";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { LevelCard } from "@/components/dashboard/level-card";
import { OverviewStats } from "@/components/dashboard/overview-stats";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { StreakCard } from "@/components/dashboard/streak-card";
import { SubjectProgressCard } from "@/components/dashboard/subject-progress-card";
import { WeeklyXpCard } from "@/components/dashboard/weekly-xp-card";

type DashboardViewProps = {
  totals: DashboardTotals;
  subjects: DashboardSubject[];
};

export function DashboardView({ totals, subjects }: DashboardViewProps) {
  const { data: attempts, error: attemptsError } = useAttempts();
  const { data: events, error: activityError } = useActivityEvents();
  const { data: goalTargets } = useGoalTargets();
  const activeTargets = goalTargets ?? DEFAULT_DAILY_GOAL_TARGETS;

  const snapshot = useMemo(() => {
    if (!attempts || !events) return null;

    const now = new Date();
    return {
      now,
      summary: buildDashboardSummary({
        attempts,
        events,
        totals,
        subjects,
        now,
        goalTargets: activeTargets,
      }),
    };
  }, [attempts, events, totals, subjects, activeTargets]);

  if (attemptsError || activityError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-border bg-surface p-5"
      >
        <p className="font-medium text-foreground">
          Unable to load your dashboard
        </p>

        <p className="mt-1 text-sm text-muted">Please try again later.</p>
      </div>
    );
  }

  if (!snapshot) {
    return <DashboardSkeleton />;
  }

  const { summary, now } = snapshot;
  const session = summary.continueSession;
  const sessionSubjectName = session
    ? subjects.find((entry) => entry.subject.id === session.subjectId)?.subject
        .name
    : undefined;

  return (
    <div className="space-y-8">
      <DashboardHeader summary={summary} now={now} />

      <div className="grid gap-4 lg:grid-cols-3">
        <ContinueStudying session={session} subjectName={sessionSubjectName} />
        <LevelCard level={summary.level} xp={summary.xp} />
      </div>

      <OverviewStats stats={summary.stats} />

      <div className="grid gap-4 lg:grid-cols-3">
        <StreakCard streak={summary.streak} />
        <div className="lg:col-span-2">
          <DailyGoalsCard
            goals={summary.dailyGoals}
            onSaveTargets={persistGoalTargets}
          />
        </div>
      </div>

      <WeeklyXpCard weeklyXp={summary.weeklyXp} />

      <AchievementsCard
        achievements={summary.achievements}
        earnedCount={summary.earnedAchievementCount}
      />

      <SubjectProgressCard subjects={summary.subjects} />

      <RecentActivity items={summary.recentActivity} now={now} />
    </div>
  );
}
