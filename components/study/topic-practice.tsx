"use client";

import Link from "next/link";
import { useState } from "react";
import { persistAttempt, useAttempts } from "@/hooks/use-attempts";
import { QuizEngine } from "@/components/quiz/quiz-engine";
import { buttonClasses } from "@/components/ui/button";
import { createAttempt } from "@/lib/quiz/create-attempt";
import { formatDateTime } from "@/lib/utils/format";
import type { PublicTopic } from "@/types/topic";

type TopicPracticeProps = {
  topic: PublicTopic;
  subjectId: string;
};

const PRACTICE_SETTINGS = {
  shuffleQuestions: true,
  shuffleOptions: true,
};

export function TopicPractice({ topic, subjectId }: TopicPracticeProps) {
  const { data: attempts, error } = useAttempts();

  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (error) {
    return (
      <p role="alert" className="text-danger">
        Your practice history could not be loaded. Please try again.
      </p>
    );
  }

  if (!attempts) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-border bg-surface p-5 text-sm text-muted"
      >
        Loading practice...
      </div>
    );
  }

  const topicStudyAttempts = attempts.filter(
    (attempt) => attempt.mode === "study" && attempt.contentId === topic.id,
  );

  const activeAttempt =
    topicStudyAttempts.find((attempt) => attempt.status === "in_progress") ??
    null;

  if (activeAttempt) {
    return (
      <QuizEngine
        key={activeAttempt.id}
        attempt={activeAttempt}
        questions={topic.questions}
      />
    );
  }

  const latestCompleted = topicStudyAttempts
    .filter((attempt) => attempt.status === "completed")
    .sort(
      (a, b) =>
        Date.parse(b.submittedAt ?? b.startedAt) -
        Date.parse(a.submittedAt ?? a.startedAt),
    )[0];

  async function startPractice() {
    if (isStarting || topic.questions.length === 0) return;

    setIsStarting(true);
    setErrorMessage(null);

    try {
      const attempt = createAttempt({
        mode: "study",
        contentId: topic.id,
        contentTitle: topic.title,
        subjectId,
        questions: topic.questions,
        settings: PRACTICE_SETTINGS,
        durationMinutes: null,
      });

      await persistAttempt(attempt);
    } catch (caught) {
      setErrorMessage(
        caught instanceof Error
          ? caught.message
          : "Practice could not be started. Please try again.",
      );
    } finally {
      setIsStarting(false);
    }
  }

  const questionCount = topic.questions.length;

  return (
    <section
      aria-labelledby="practice-heading"
      className="mx-auto max-w-3xl space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      {/* Practice introduction */}
      <div className="space-y-2">
        <h2
          id="practice-heading"
          className="text-lg font-semibold text-foreground"
        >
          Practice questions
        </h2>

        <p className="text-pretty leading-7 text-muted">
          Test your understanding of this topic. Questions and answer options
          are presented in random order.
        </p>
      </div>

      {/* Practice information */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-sm text-muted">Questions</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
            {questionCount}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-sm text-muted">Practice mode</p>
          <p className="mt-1 font-semibold text-foreground">Self-paced</p>
        </div>
      </div>

      {/* Previous attempt */}
      {latestCompleted ? (
        <div className="space-y-3 rounded-lg border border-border bg-background p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Previous attempt
              </p>
              <p className="text-xs text-muted">
                {formatDateTime(
                  latestCompleted.submittedAt ?? latestCompleted.startedAt,
                )}
              </p>
            </div>

            <p className="text-xl font-semibold tabular-nums text-foreground">
              {latestCompleted.result?.percentage ?? 0}%
            </p>
          </div>

          <Link
            href={`/results/${latestCompleted.id}`}
            className="inline-flex items-center text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Review previous attempt
          </Link>
        </div>
      ) : null}

      {/* Error feedback */}
      {errorMessage ? (
        <p
          role="alert"
          className="rounded-lg border border-danger/30 bg-background p-3 text-sm text-danger"
        >
          {errorMessage}
        </p>
      ) : null}

      {/* Start practice */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={startPractice}
          disabled={isStarting || questionCount === 0}
          aria-busy={isStarting}
          className={`${buttonClasses("primary")} w-full sm:w-auto`}
        >
          {isStarting
            ? "Starting practice..."
            : latestCompleted
              ? "Start new practice"
              : "Start practice"}
        </button>

        {questionCount === 0 ? (
          <p className="text-sm text-muted">
            No practice questions are available for this topic yet.
          </p>
        ) : (
          <p className="text-xs text-muted">
            No time limit. Your answers and progress are saved.
          </p>
        )}
      </div>
    </section>
  );
}
