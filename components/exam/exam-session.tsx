"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import useSWR from "swr";

import { useAttempt } from "@/hooks/use-attempts";
import { QuizEngine } from "@/components/quiz/quiz-engine";
import { buttonClasses } from "@/components/ui/button";

import type { PublicExam } from "@/types/exam";

type ExamSessionProps = {
  attemptId: string;
};

async function fetchExam(url: string): Promise<PublicExam> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("The examination could not be loaded.");
  }

  return (await response.json()) as PublicExam;
}

export function ExamSession({ attemptId }: ExamSessionProps) {
  const router = useRouter();

  const { attempt, isLoading, hasError } = useAttempt(attemptId);

  const isCompleted = attempt?.status === "completed";

  const {
    data: exam,
    error: examError,
    isValidating,
    mutate,
  } = useSWR(
    attempt && attempt.mode === "exam" && !isCompleted
      ? `/api/exams/${attempt.contentId}`
      : null,
    fetchExam,
    {
      revalidateOnFocus: false,
    },
  );

  // Redirect completed examinations to their results.
  useEffect(() => {
    if (isCompleted) {
      router.replace(`/results/${attemptId}`);
    }
  }, [isCompleted, attemptId, router]);

  // Loading attempt
  if (isLoading) {
    return <ExamSessionSkeleton />;
  }

  // Attempt loading error
  if (hasError) {
    return (
      <ExamSessionError
        title="Unable to load examination"
        description="Something went wrong while retrieving your examination attempt. Please try again."
        action={
          <button
            type="button"
            onClick={() => router.refresh()}
            className={buttonClasses("secondary")}
          >
            Try again
          </button>
        }
      />
    );
  }

  // Completed examination
  if (isCompleted) {
    return (
      <section
        className="flex min-h-64 flex-col items-center justify-center gap-3 text-center"
        aria-live="polite"
      >
        <div className="size-8 animate-spin rounded-full border-2 border-border border-t-foreground" />

        <h1 className="text-lg font-semibold text-foreground">
          Opening your results
        </h1>

        <p className="text-sm text-muted">
          Your examination has been completed.
        </p>
      </section>
    );
  }

  // Missing or invalid attempt
  if (!attempt || attempt.mode !== "exam") {
    return (
      <ExamSessionError
        title="Examination not found"
        description="This examination attempt could not be found or is not available on this device."
        action={
          <Link href="/exam-practice" className={buttonClasses("secondary")}>
            Browse examinations
          </Link>
        }
      />
    );
  }

  // Examination loading error
  if (examError) {
    return (
      <ExamSessionError
        title="Unable to load questions"
        description="Your examination attempt is available, but its questions could not be retrieved. Your attempt has not been discarded."
        action={
          <button
            type="button"
            onClick={() => mutate()}
            disabled={isValidating}
            className={buttonClasses("secondary")}
          >
            {isValidating ? "Retrying..." : "Try again"}
          </button>
        }
      />
    );
  }

  // Examination loading
  if (!exam) {
    return <ExamSessionSkeleton message="Preparing your questions..." />;
  }

  return (
    <div className="space-y-6">
      {/* Examination header */}
      <header className="space-y-2 border-b border-border pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Examination in progress
          </p>

          <span className="text-xs text-muted">
            {exam.questions.length} questions
          </span>
        </div>

        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {exam.title}
        </h1>

        <p className="text-sm leading-6 text-muted">
          Answer each question carefully. Monitor your remaining time and submit
          your examination before the timer expires.
        </p>
      </header>

      {/* Quiz */}
      <QuizEngine
        key={attempt.id}
        attempt={attempt}
        questions={exam.questions}
      />
    </div>
  );
}

/* Loading state */

function ExamSessionSkeleton({
  message = "Loading examination...",
}: {
  message?: string;
}) {
  return (
    <div role="status" aria-label={message} className="space-y-6">
      <div className="space-y-3 border-b border-border pb-5">
        <div className="h-3 w-36 animate-pulse rounded bg-border" />
        <div className="h-7 w-3/4 animate-pulse rounded bg-border" />
        <div className="h-4 w-full animate-pulse rounded bg-border" />
      </div>

      <div className="flex items-center justify-between">
        <div className="h-5 w-28 animate-pulse rounded bg-border" />
        <div className="h-8 w-20 animate-pulse rounded bg-border" />
      </div>

      <div className="space-y-3">
        <div className="h-6 w-4/5 animate-pulse rounded bg-border" />

        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-14 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </div>

      <p className="text-center text-xs text-muted">{message}</p>
    </div>
  );
}

/* Error state */

function ExamSessionError({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <section
      role="alert"
      className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface px-5 py-10 text-center"
    >
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>

      <p className="max-w-md text-sm leading-6 text-muted">{description}</p>

      <div className="mt-2">{action}</div>
    </section>
  );
}
