import { Award, Zap } from "lucide-react";

import { Meter } from "@/components/dashboard/meter";
import type { LevelSummary, XpBreakdown } from "@/lib/gamification/xp";

type LevelCardProps = {
  level: LevelSummary;
  xp: XpBreakdown;
};

export function LevelCard({ level, xp }: LevelCardProps) {
  return (
    <section
      aria-labelledby="level-heading"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="level-heading" className="text-sm font-medium text-muted">
          Learning level
        </h2>

        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold tabular-nums text-foreground">
          <Zap aria-hidden="true" className="size-3.5 text-accent" />
          {xp.total.toLocaleString("en-GB")} XP
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Award aria-hidden="true" className="size-6" />
        </span>

        <div className="min-w-0">
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            Level {level.level}
          </p>
          <p className="text-sm font-medium text-primary">{level.title}</p>
        </div>
      </div>

      <div className="space-y-2">
        <Meter
          value={level.progressPercent}
          label={`Progress to level ${level.level + 1}`}
          valueText={`${level.xpIntoLevel} of ${level.xpForNextLevel} XP toward level ${level.level + 1}`}
        />

        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="tabular-nums text-muted">
            {level.xpIntoLevel.toLocaleString("en-GB")} /{" "}
            {level.xpForNextLevel.toLocaleString("en-GB")} XP
          </span>

          <span className="tabular-nums font-medium text-foreground">
            {level.xpToNextLevel.toLocaleString("en-GB")} XP to Level{" "}
            {level.level + 1}
          </span>
        </div>
      </div>

      <p className="mt-auto text-xs leading-5 text-muted">
        XP comes from completed topics, graded questions and finished exams.
      </p>
    </section>
  );
}
