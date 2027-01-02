import Link from "next/link";
import { Award, Zap } from "lucide-react";

import { RuleHint } from "@/components/gamification/rule-hint";
import { Meter } from "@/components/dashboard/meter";
import { XP_RULES } from "@/lib/gamification/rules";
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
        <h2
          id="level-heading"
          className="flex items-center gap-1 text-sm font-medium text-muted"
        >
          Learning level
          <RuleHint label="How XP and levels work">
            <p>
              XP is earned from server-graded work:{" "}
              {XP_RULES.firstCorrectAnswer} XP for a first-time correct answer (
              {XP_RULES.firstIncorrectAnswer} if incorrect),{" "}
              {XP_RULES.repeatCorrectAnswer} XP for a repeat correct answer (
              {XP_RULES.repeatIncorrectAnswer} if incorrect),{" "}
              {XP_RULES.topicCompleted} XP for completing a topic once, and{" "}
              {XP_RULES.examCompleted} XP for completing an exam once.
            </p>
            <p className="mt-2 text-muted">
              Each level costs 100 XP more than the previous one. Level{" "}
              {level.level} began at {level.levelStartXp.toLocaleString("en-GB")}{" "}
              XP and Level {level.level + 1} begins at{" "}
              {level.nextLevelXp.toLocaleString("en-GB")} XP.{" "}
              <Link
                href="/gamification"
                className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                How it works
              </Link>
            </p>
          </RuleHint>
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

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span className="tabular-nums text-muted">
            {level.xpIntoLevel.toLocaleString("en-GB")} /{" "}
            {level.xpForNextLevel.toLocaleString("en-GB")} XP
          </span>

          <span className="flex items-center gap-1 tabular-nums font-medium text-foreground">
            {level.xpToNextLevel.toLocaleString("en-GB")} XP to Level{" "}
            {level.level + 1}
            <RuleHint label="How level progress is calculated">
              <p>
                Levels never go down. Your progress bar shows XP earned inside
                your current level: {level.xpIntoLevel.toLocaleString("en-GB")}{" "}
                of {level.xpForNextLevel.toLocaleString("en-GB")} XP. Your total
                XP is recalculated from graded work every time you open the
                dashboard, so refreshing never changes it.
              </p>
            </RuleHint>
          </span>
        </div>
      </div>

      <p className="mt-auto text-xs leading-5 text-muted">
        XP comes from completed topics, graded questions and finished exams.{" "}
        <Link
          href="/gamification"
          className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          How it works
        </Link>
      </p>
    </section>
  );
}
