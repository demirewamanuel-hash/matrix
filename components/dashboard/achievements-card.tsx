import {
  Award,
  BookOpenCheck,
  CalendarCheck2,
  CheckCircle2,
  Library,
  ListChecks,
  Lock,
  Milestone,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { formatShortDate } from "@/lib/utils/format";
import { Meter } from "@/components/dashboard/meter";
import type {
  AchievementId,
  AchievementProgress,
} from "@/lib/gamification/achievements";

const ACHIEVEMENT_ICONS: Record<AchievementId, LucideIcon> = {
  "first-topic": BookOpenCheck,
  "ten-questions": ListChecks,
  "streak-5": CalendarCheck2,
  "ten-topics": Library,
  "hundred-questions": Milestone,
  "perfect-score": Trophy,
};

function AchievementCard({
  achievement,
}: {
  achievement: AchievementProgress;
}) {
  const Icon = ACHIEVEMENT_ICONS[achievement.id];
  const { earned } = achievement;

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-surface p-4",
        earned ? "border-border" : "border-dashed border-border",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            earned ? "bg-primary/10 text-primary" : "bg-background text-muted",
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-balance text-sm font-semibold text-foreground">
            <span className="sr-only">{earned ? "Earned: " : "Locked: "}</span>
            {achievement.title}
          </h3>

          <p className="mt-1 text-pretty text-xs leading-5 text-muted">
            {achievement.description}
          </p>
        </div>

        {earned ? (
          <CheckCircle2
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
        ) : (
          <Lock aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
        )}
      </div>

      <div className="mt-auto">
        {earned && achievement.earnedAt ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            Earned {formatShortDate(achievement.earnedAt)}
          </p>
        ) : (
          <div className="space-y-1.5">
            <Meter
              value={(achievement.current / achievement.target) * 100}
              label={`${achievement.title} progress`}
              tone="subtle"
              valueText={`${achievement.current} of ${achievement.target} ${achievement.unit}`}
            />

            <p className="text-xs tabular-nums text-muted">
              {achievement.current} of {achievement.target} {achievement.unit}
            </p>
          </div>
        )}
      </div>
    </li>
  );
}

type AchievementsCardProps = {
  achievements: AchievementProgress[];
  earnedCount: number;
};

export function AchievementsCard({
  achievements,
  earnedCount,
}: AchievementsCardProps) {
  return (
    <section aria-labelledby="achievements-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="achievements-heading"
          className="flex items-center gap-2 text-lg font-semibold text-foreground"
        >
          <Award aria-hidden="true" className="size-5 text-muted" />
          Achievements
        </h2>

        <span className="text-sm tabular-nums text-muted">
          {earnedCount} of {achievements.length} earned
        </span>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((achievement) => (
          <AchievementCard
            key={achievement.id}
            achievement={achievement}
          />
        ))}
      </ul>
    </section>
  );
}
