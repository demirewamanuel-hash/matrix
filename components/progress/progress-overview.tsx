"use client";

import Link from "next/link";
import { useAttempts } from "@/hooks/use-attempts";
import { buttonClasses } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { summarizeProgress } from "@/lib/attempts/progress";
import { formatDateTime } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

import type { SubjectSummary } from "@/lib/content/registry";
import type { QuizAttempt } from "@/types/attempt";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Target,
} from "lucide-react";

type ProgressTotals = Parameters<typeof summarizeProgress>[1];

type ProgressOverviewProps = {
  totals: ProgressTotals;
  subjects: SubjectSummary[];
};

function attemptHref(attempt: QuizAttempt): string {
  return attempt.mode === "exam"
    ? `/exam/${attempt.id}`
    : `/study/${attempt.subjectId}/topic/${attempt.contentId}`;
}

function percentage(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/* ----------------------------------
   Statistics
---------------------------------- */

function StatTile({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <dt className="text-sm font-medium text-muted">{label}</dt>

        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted" />
      </div>

      <dd className="mt-3 text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </dd>

      <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
    </div>
  );
}

/* ----------------------------------
   Continue Studying
---------------------------------- */

function ContinueStudying({ attempt }: { attempt: QuizAttempt }) {
  return (
    <section
      aria-labelledby="continue-heading"
      className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <BookOpen aria-hidden="true" className="size-5" />
        </div>

        <div className="min-w-0 space-y-1">
          <h2 id="continue-heading" className="text-sm font-medium text-muted">
            Continue where you left off
          </h2>

          <p className="break-words text-lg font-semibold text-foreground">
            {attempt.contentTitle}
          </p>

          <p className="text-sm text-muted">
            Your previous study session is waiting.
          </p>
        </div>
      </div>

      <Link
        href={attemptHref(attempt)}
        className={cn(buttonClasses("primary"), "shrink-0")}
      >
        Continue studying
        <ArrowRight aria-hidden="true" className="ml-2 size-4" />
      </Link>
    </section>
  );
}

/* ----------------------------------
   Recent Activity Item
---------------------------------- */

function RecentActivityItem({
  attempt,
  subjectName,
}: {
  attempt: QuizAttempt;
  subjectName: string;
}) {
  const completed = attempt.status === "completed";
  const href = attemptHref(attempt);
  const result = attempt.result?.percentage ?? 0;

  return (
    <li className="min-w-0">
      <div className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg",
              "bg-primary/10 text-primary",
            )}
          >
            {completed ? (
              <CheckCircle2 aria-hidden="true" className="size-5" />
            ) : (
              <BookOpen aria-hidden="true" className="size-5" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <Link
              href={href}
              className="block truncate font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {attempt.contentTitle}
            </Link>

            <p className="text-sm text-muted">
              {subjectName}
              {" · "}
              {formatDateTime(attempt.startedAt)}
            </p>

            {completed && (
              <p className="text-xs text-muted">Result: {result}%</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
              completed
                ? "bg-primary/10 text-primary"
                : "border border-primary/20 bg-primary/10 text-primary",
            )}
          >
            {completed ? "Completed" : "In progress"}
          </span>

          <Link
            href={href}
            aria-label={
              completed
                ? `View ${attempt.contentTitle} results`
                : `Continue ${attempt.contentTitle}`
            }
            className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {completed ? "View" : "Continue"}

            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </li>
  );
}

/* ----------------------------------
   Main Progress Overview
---------------------------------- */

export function ProgressOverview({ totals, subjects }: ProgressOverviewProps) {
  const { data: attempts, error } = useAttempts();

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-border bg-surface p-5"
      >
        <p className="font-medium text-foreground">
          Unable to load your progress
        </p>

        <p className="mt-1 text-sm text-muted">Please try again later.</p>
      </div>
    );
  }

  if (!attempts) {
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <p className="text-sm text-muted">Loading your progress...</p>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl border border-border bg-surface motion-reduce:animate-none"
            />
          ))}
        </div>

        <div className="h-32 animate-pulse rounded-xl border border-border bg-surface motion-reduce:animate-none" />
      </div>
    );
  }

  const summary = summarizeProgress(attempts, totals);

  const subjectNameById = new Map(
    subjects.map((entry) => [entry.subject.id, entry.subject.name]),
  );

  const accuracy = percentage(
    summary.correctAnswers,
    summary.questionsAnswered,
  );

  return (
    <div className="space-y-8">
      {/* Continue Studying */}

      {summary.continueAttempt && (
        <ContinueStudying attempt={summary.continueAttempt} />
      )}

      {/* Overall Statistics */}

      <section aria-label="Overall learning statistics">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            label="Topics completed"
            value={`${summary.topicsCompleted}/${totals.totalTopics}`}
            description="Topics you have finished"
            icon={CheckCircle2}
          />

          <StatTile
            label="Overall progress"
            value={`${summary.overallPercent}%`}
            description="Your learning progress"
            icon={Target}
          />

          <StatTile
            label="Questions answered"
            value={summary.questionsAnswered.toLocaleString()}
            description="Total questions attempted"
            icon={BookOpen}
          />

          <StatTile
            label="Accuracy"
            value={`${accuracy}%`}
            description="Correct answers out of attempted questions"
            icon={Target}
          />
        </dl>
      </section>

      {/* Subject Progress */}

      <section aria-labelledby="subject-progress-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="subject-progress-heading"
            className="text-lg font-semibold text-foreground"
          >
            Progress by subject
          </h2>

          <span className="text-sm text-muted">
            {summary.subjects.length} subjects
          </span>
        </div>

        {summary.subjects.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-sm text-muted">
              No subject progress available yet. Start studying a topic to track
              your progress.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {summary.subjects.map((subject) => {
              const subjectName =
                subjectNameById.get(subject.subjectId) ?? subject.subjectId;

              const progress = percentage(
                subject.completedTopics,
                subject.totalTopics,
              );

              return (
                <li key={subject.subjectId}>
                  <Link
                    href={`/study/${subject.subjectId}`}
                    aria-label={`Open ${subjectName}. ${subject.completedTopics} of ${subject.totalTopics} topics completed, ${progress}% progress.`}
                    className="
                      group block min-w-0 rounded-xl border
                      border-border bg-surface p-5
                      transition-colors
                      hover:border-primary
                      focus-visible:outline-2
                      focus-visible:outline-offset-2
                      focus-visible:outline-accent
                    "
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="truncate font-semibold text-foreground">
                        {subjectName}
                      </h3>

                      <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">
                        {progress}%
                      </span>
                    </div>

                    <ProgressBar
                      value={progress}
                      label={`${subjectName} progress`}
                    />

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-sm text-muted">
                        {subject.completedTopics} of {subject.totalTopics}{" "}
                        topics
                      </span>

                      <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                        Study
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                        />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Recent Study */}

      <section aria-labelledby="recent-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock3 aria-hidden="true" className="size-5 text-muted" />

            <h2
              id="recent-heading"
              className="text-lg font-semibold text-foreground"
            >
              Recent study
            </h2>
          </div>

          <span className="text-sm text-muted">Latest activity</span>
        </div>

        {summary.recentStudy.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-6 text-center">
            <BookOpen
              aria-hidden="true"
              className="mx-auto size-8 text-muted"
            />

            <p className="mt-3 font-semibold text-foreground">
              No study activity yet
            </p>

            <p className="mt-1 text-sm text-muted">
              Your completed and ongoing study sessions will appear here.
            </p>

            <Link
              href="/study"
              className={cn(buttonClasses("primary"), "mt-4")}
            >
              Start studying
              <ArrowRight aria-hidden="true" className="ml-2 size-4" />
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <ul className="divide-y divide-border">
              {summary.recentStudy.map((attempt) => (
                <RecentActivityItem
                  key={attempt.id}
                  attempt={attempt}
                  subjectName={
                    subjectNameById.get(attempt.subjectId) ?? attempt.subjectId
                  }
                />
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
