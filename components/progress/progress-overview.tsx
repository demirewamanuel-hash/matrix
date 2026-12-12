"use client";

import Link from "next/link";
import { useAttempts } from "@/hooks/use-attempts";
import { buttonClasses } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { summarizeProgress } from "@/lib/attempts/progress";
import { formatDateTime } from "@/lib/utils/format";
import type { SubjectSummary } from "@/lib/content/registry";
import type { QuizAttempt } from "@/types/attempt";

type ProgressTotals = Parameters<typeof summarizeProgress>[1];

type ProgressOverviewProps = {
  totals: ProgressTotals;
  subjects: SubjectSummary[];
};

function attemptHref(attempt: QuizAttempt): string {
  return attempt.mode === "exam" ? `/exam/${attempt.id}` : `/study/${attempt.subjectId}/topic/${attempt.contentId}`;
}

function percentage(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{value}</dd>
    </div>
  );
}

export function ProgressOverview({ totals, subjects }: ProgressOverviewProps) {
  const { data: attempts, error } = useAttempts();

  if (error) {
    return <p role="alert" className="text-danger">Your progress could not be loaded.</p>;
  }

  if (!attempts) {
    return <p className="text-muted">Loading progress...</p>;
  }

  const summary = summarizeProgress(attempts, totals);
  const subjectNameById = new Map(subjects.map((entry) => [entry.subject.id, entry.subject.name]));

  return (
    <div className="space-y-8">
      {summary.continueAttempt ? (
        <section
          aria-labelledby="continue-heading"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5"
        >
          <div className="min-w-0 space-y-1">
            <h2 id="continue-heading" className="text-sm font-medium text-muted">
              Continue where you left off
            </h2>
            <p className="truncate text-lg font-semibold text-foreground">{summary.continueAttempt.contentTitle}</p>
          </div>
          <Link href={attemptHref(summary.continueAttempt)} className={buttonClasses("primary")}>
            Continue
          </Link>
        </section>
      ) : null}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Topics completed" value={`${summary.topicsCompleted} of ${totals.totalTopics}`} />
        <StatTile label="Overall progress" value={`${summary.overallPercent}%`} />
        <StatTile label="Questions answered" value={String(summary.questionsAnswered)} />
        <StatTile
          label="Accuracy"
          value={`${percentage(summary.correctAnswers, summary.questionsAnswered)}%`}
        />
      </dl>

      <section aria-labelledby="subject-progress-heading" className="space-y-4">
        <h2 id="subject-progress-heading" className="text-lg font-semibold text-foreground">
          Progress by subject
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {summary.subjects.map((subject) => (
            <li key={subject.subjectId}>
              <Link
                href={`/study/${subject.subjectId}`}
                className="block rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ProgressBar
                  value={percentage(subject.completedTopics, subject.totalTopics)}
                  label={`${subjectNameById.get(subject.subjectId) ?? subject.subjectId}: ${subject.completedTopics} of ${subject.totalTopics} topics`}
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recent-heading" className="space-y-4">
        <h2 id="recent-heading" className="text-lg font-semibold text-foreground">
          Recent study
        </h2>
        {summary.recentStudy.length === 0 ? (
          <p className="text-muted">No study sessions yet. Open a subject to start a topic.</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
            {summary.recentStudy.map((attempt) => (
              <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <Link href={attemptHref(attempt)} className="font-semibold text-foreground underline-offset-4 hover:underline">
                    {attempt.contentTitle}
                  </Link>
                  <p className="text-sm text-muted">Started {formatDateTime(attempt.startedAt)}</p>
                </div>
                <span className="text-sm font-medium text-muted">
                  {attempt.status === "completed" ? `Completed, ${attempt.result?.percentage ?? 0}%` : "In progress"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
