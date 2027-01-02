"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Target,
} from "lucide-react";

import {
  DAILY_GOAL_LIMITS,
  DEFAULT_DAILY_GOAL_TARGETS,
  type DailyGoalSummary,
  type DailyGoalTargets,
  type GoalProgress,
} from "@/lib/gamification/daily-goals";
import { RuleHint } from "@/components/gamification/rule-hint";
import { Meter } from "@/components/dashboard/meter";

const actionButtonBase =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

const primaryActionClasses = `${actionButtonBase} bg-primary text-primary-foreground hover:bg-primary/90`;
const secondaryActionClasses = `${actionButtonBase} border border-border bg-surface text-foreground hover:bg-background`;
const stepperButtonClasses =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40";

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

function TargetStepper({
  label,
  description,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (next: number) => void;
}) {
  const lowerLabel = label.toLowerCase();

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs leading-5 text-muted">{description}</p>
      </div>

      <div
        role="group"
        aria-label={label}
        className="flex shrink-0 items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          disabled={disabled || value <= min}
          aria-label={`Decrease ${lowerLabel}`}
          className={stepperButtonClasses}
        >
          <Minus aria-hidden="true" className="size-4" />
        </button>

        <span
          aria-live="polite"
          className="w-10 text-center text-base font-semibold tabular-nums text-foreground"
        >
          {value}
        </span>

        <button
          type="button"
          onClick={() => onChange(value + 1)}
          disabled={disabled || value >= max}
          aria-label={`Increase ${lowerLabel}`}
          className={stepperButtonClasses}
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}

type DailyGoalsCardProps = {
  goals: DailyGoalSummary;
  onSaveTargets: (targets: DailyGoalTargets) => Promise<void>;
};

export function DailyGoalsCard({ goals, onSaveTargets }: DailyGoalsCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<DailyGoalTargets>(
    DEFAULT_DAILY_GOAL_TARGETS,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savedTargets: DailyGoalTargets = {
    questions: goals.questions.target,
    topics: goals.topics.target,
  };
  const draftMatchesDefaults =
    draft.questions === DEFAULT_DAILY_GOAL_TARGETS.questions &&
    draft.topics === DEFAULT_DAILY_GOAL_TARGETS.topics;

  function startEditing() {
    setDraft(savedTargets);
    setError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      await onSaveTargets(draft);
      setIsEditing(false);
    } catch {
      setError(
        "Your daily goals could not be saved. Check that browser storage is available.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const targetCopy = `Aim for ${goals.questions.target} ${
    goals.questions.target === 1 ? "question" : "questions"
  } and ${goals.topics.target} ${
    goals.topics.target === 1 ? "topic" : "topics"
  } today. Each question counts once per day, and a topic counts when you submit every question.`;

  return (
    <section
      aria-labelledby="goals-heading"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2
          id="goals-heading"
          className="flex items-center gap-1.5 text-sm font-medium text-muted"
        >
          <Target aria-hidden="true" className="size-4" />
          Today&apos;s goals
          <RuleHint label="How daily goals are counted">
            <p>
              Questions counts each different question graded today once, even
              if you answer it again in another attempt. Checked practice
              answers and answers in submitted quizzes or exams all count.
            </p>
            <p className="mt-2">
              Topics counts topics submitted today with every question answered.
              Both goals use your device&apos;s local calendar day and reset at
              midnight. Meeting them does not award XP.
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

        {isEditing ? null : (
          <div className="flex items-center gap-2">
            {goals.allMet ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                Goal met
              </span>
            ) : (
              <span className="text-xs text-muted">Resets daily</span>
            )}

            <button
              type="button"
              onClick={startEditing}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Pencil aria-hidden="true" className="size-3.5" />
              Edit goals
              <span className="sr-only"> for today</span>
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-4 rounded-xl border border-border bg-background p-4">
            <TargetStepper
              label="Questions per day"
              description="Checked practice and submitted answers."
              value={draft.questions}
              min={DAILY_GOAL_LIMITS.questions.min}
              max={DAILY_GOAL_LIMITS.questions.max}
              disabled={isSaving}
              onChange={(questions) =>
                setDraft((current) => ({ ...current, questions }))
              }
            />

            <TargetStepper
              label="Topics per day"
              description="Completed practice topics."
              value={draft.topics}
              min={DAILY_GOAL_LIMITS.topics.min}
              max={DAILY_GOAL_LIMITS.topics.max}
              disabled={isSaving}
              onChange={(topics) =>
                setDraft((current) => ({ ...current, topics }))
              }
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isSaving}
              className={primaryActionClasses}
            >
              {isSaving ? "Saving..." : "Save goals"}
            </button>

            <button
              type="button"
              onClick={cancelEditing}
              disabled={isSaving}
              className={secondaryActionClasses}
            >
              Cancel
            </button>

            {draftMatchesDefaults ? null : (
              <button
                type="button"
                onClick={() => setDraft(DEFAULT_DAILY_GOAL_TARGETS)}
                disabled={isSaving}
                className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Use defaults
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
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
              : targetCopy}
          </p>
        </>
      )}
    </section>
  );
}
