"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { persistAttempt, useAttempt } from "@/hooks/use-attempts";
import { AnswerReview } from "@/components/quiz/answer-review";
import { QuizResults } from "@/components/quiz/quiz-results";
import { buttonClasses } from "@/components/ui/button";

import { createAttempt } from "@/lib/quiz/create-attempt";
import { formatDateTime, formatDuration } from "@/lib/utils/format";

import type { QuizAttempt } from "@/types/attempt";
import type { PublicQuestion } from "@/types/question";

type ResultsViewProps = {
  attemptId: string;
};

/**
 * A completed attempt must have a valid result.
 * This type guard allows TypeScript to narrow the result safely.
 */
type CompletedAttempt = QuizAttempt & {
  status: "completed";
  result: NonNullable<QuizAttempt["result"]>;
};

function isCompletedAttempt(
  attempt: QuizAttempt | null | undefined,
): attempt is CompletedAttempt {
  return (
    attempt !== null &&
    attempt !== undefined &&
    attempt.status === "completed" &&
    attempt.result !== null &&
    attempt.result !== undefined
  );
}

function questionsFromAttempt(attempt: CompletedAttempt): PublicQuestion[] {
  return [...attempt.result.review]
    .sort((a, b) => a.position - b.position)
    .map((item) => ({
      id: item.questionId,
      text: item.text,
      figure: item.figure,
      solutionFigure: item.solutionFigure,
      options: item.options.map((option) => ({
        id: option.id,
        text: option.text,
      })),
    }));
}

function ResultsLoading() {
  return (
    <div
      className="space-y-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Loading quiz results...</span>

      <header className="space-y-4 border-b border-border pb-6">
        <div className="h-4 w-36 animate-pulse rounded bg-muted/20" />
        <div className="h-8 w-3/4 animate-pulse rounded bg-muted/20" />
        <div className="h-4 w-56 animate-pulse rounded bg-muted/20" />
      </header>

      <section className="space-y-4">
        <div className="h-36 animate-pulse rounded-xl border border-border bg-surface" />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <div className="h-11 w-36 animate-pulse rounded-lg bg-muted/20" />
        <div className="h-11 w-40 animate-pulse rounded-lg bg-muted/20" />
      </div>

      <section className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-muted/20" />

        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </section>
    </div>
  );
}

function ResultsError() {
  return (
    <section
      className="space-y-4 rounded-xl border border-border bg-surface p-6"
      role="alert"
    >
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-foreground">
          Unable to load results
        </h1>

        <p className="text-sm text-muted">
          Something went wrong while loading your quiz results. Please try
          again.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={buttonClasses("primary")}
        >
          Try again
        </button>

        <Link href="/history" className={buttonClasses("secondary")}>
          View exam history
        </Link>
      </div>
    </section>
  );
}

export function ResultsView({ attemptId }: ResultsViewProps) {
  const router = useRouter();

  const { attempt, isLoading, hasError } = useAttempt(attemptId);

  const [isRetrying, setIsRetrying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return <ResultsLoading />;
  }

  if (hasError) {
    return <ResultsError />;
  }

  if (!attempt) {
    return (
      <section className="space-y-4" role="status">
        <h1 className="text-2xl font-semibold text-foreground">
          Results not found
        </h1>

        <p className="text-muted">
          This attempt is not available on this device.
        </p>

        <Link href="/history" className={buttonClasses("secondary")}>
          View exam history
        </Link>
      </section>
    );
  }

  if (!isCompletedAttempt(attempt)) {
    const isExam = attempt.mode === "exam";

    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">
          {attempt.contentTitle}
        </h1>

        <p className="text-muted">This attempt has not been submitted yet.</p>

        <Link
          href={isExam ? `/exam/${attempt.id}` : `/study/${attempt.subjectId}`}
          className={buttonClasses("primary")}
        >
          Continue attempt
        </Link>
      </section>
    );
  }

  // TypeScript now knows that result is non-null.
  const completedAttempt = attempt;
  const result = completedAttempt.result;
  const isExam = completedAttempt.mode === "exam";

  const overviewHref = isExam
    ? `/exam-practice/${completedAttempt.subjectId}`
    : `/study/${completedAttempt.subjectId}`;

  async function retryAttempt() {
    if (isRetrying) return;

    setIsRetrying(true);
    setErrorMessage(null);

    try {
      const retry = createAttempt({
        mode: completedAttempt.mode,
        contentId: completedAttempt.contentId,
        contentTitle: completedAttempt.contentTitle,
        subjectId: completedAttempt.subjectId,
        questions: questionsFromAttempt(completedAttempt),
        settings: completedAttempt.settings,
        durationMinutes: completedAttempt.durationMinutes,
      });

      await persistAttempt(retry);

      router.push(
        isExam
          ? `/exam/${retry.id}`
          : `/study/${completedAttempt.subjectId}/topic/${completedAttempt.contentId}`,
      );
    } catch (caught) {
      setErrorMessage(
        caught instanceof Error
          ? caught.message
          : "A new attempt could not be created.",
      );

      setIsRetrying(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Results header */}
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted">
          {isExam ? "Examination result" : "Practice result"}
        </p>

        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {completedAttempt.contentTitle}
        </h1>

        <p className="text-sm text-muted">
          Submitted {formatDateTime(completedAttempt.submittedAt)} · Time taken{" "}
          {formatDuration(result.timeTakenSeconds)}
        </p>
      </header>

      {/* Score and performance summary */}
      <QuizResults result={result} />

      {/* Result actions */}
      <section className="space-y-3" aria-label="Result actions">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={retryAttempt}
            disabled={isRetrying}
            aria-busy={isRetrying}
            className={buttonClasses("primary")}
          >
            {isRetrying
              ? "Preparing..."
              : isExam
                ? "Retake examination"
                : "Practice again"}
          </button>

          <Link href={overviewHref} className={buttonClasses("secondary")}>
            Back to {isExam ? "examinations" : "subject topics"}
          </Link>
        </div>

        {errorMessage && (
          <p role="alert" className="text-sm text-danger">
            {errorMessage}
          </p>
        )}
      </section>

      {/* Question-by-question review */}
      <section aria-label="Answer review">
        <AnswerReview review={result.review} />
      </section>
    </div>
  );
}
