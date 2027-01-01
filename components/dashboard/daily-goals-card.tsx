import { CheckCircle2, Target } from "lucide-react";

import {
  DAILY_GOAL_TARGETS,
  type DailyGoalSummary,
  type GoalProgress,
} from "@/lib/gamification/daily-goals";
import { Meter } from "@/components/dashboard/meter";

function GoalRow({
  label,
  unit,
  goal,
}: {
  label: string;
  unit: string;
  goal: GoalProgress;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-foreground">{label}</span>

        <span className="text-sm font-semibold tabular-nums text-foreground">
          {goal.completed}
          <span className="font-normal text-muted"> / {goal.target}</span>
        </span>
      </div>

      <Meter
        value={goal.percent}
        label={label}
        tone={goal.met ? "success" : "primary"}
        valueText={`${goal.completed} of ${goal.target} ${unit}`}
      />
    </div>
  );
}

type DailyGoalsCardProps = {
  goals: DailyGoalSummary;
};

export function DailyGoalsCard({ goals }: DailyGoalsCardProps) {
  return (
    <section
      aria-labelledby="goals-heading"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="goals-heading"
          className="flex items-center gap-2 text-sm font-medium text-muted"
        >
          <Target aria-hidden="true" className="size-4" />
          Today&apos;s goals
        </h2>

        {goals.allMet ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
            Goal met
          </span>
        ) : (
          <span className="text-xs text-muted">Resets daily</span>
        )}
      </div>

      <div className="mt-4 space-y-4">
        <GoalRow
          label="Questions answered"
          unit="questions"
          goal={goals.questions}
        />

        <GoalRow
          label="Topics completed"
          unit="topics"
          goal={goals.topics}
        />
      </div>

      <p className="mt-4 text-xs leading-5 text-muted">
        {goals.allMet
          ? "Both goals are complete. You have done today's work."
          : `Aim for ${DAILY_GOAL_TARGETS.questions} questions and ${DAILY_GOAL_TARGETS.topics} topic today. Checked practice and submitted work count.`}
      </p>
    </section>
  );
}
