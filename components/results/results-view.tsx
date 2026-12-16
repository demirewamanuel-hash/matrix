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

function questionsFromAttempt(attempt: QuizAttempt): PublicQuestion[] {
  if (!attempt.result) return [];
  return [...attempt.result.review]
    .sort((a, b) => a.position - b.position)
    .map((item) => ({
      id: item.questionId,
      text: item.text,
      figure: item.figure,
      solutionFigure: item.solutionFigure,
      options: item.options.map((option) => ({ id: option.id, text: option.text })),
    }));
}

export function ResultsView({ attemptId }: ResultsViewProps) {
  const router = useRouter();
  const { attempt, isLoading, hasError } = useAttempt(attemptId);
  const [isRetrying, setIsRetrying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (hasError) {
    return <p role="alert" className="text-danger">Your results could not be loaded.</p>;
  }

  if (isLoading) {
    return <p className="text-muted">Loading results...</p>;
  }

  if (!attempt) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">Results not found</h1>
        <p className="text-muted">This attempt is not available on this device.</p>
        <Link href="/history" className={buttonClasses("secondary")}>
          View exam history
        </Link>
      </section>
    );
  }

  const isExam = attempt.mode === "exam";
  const overviewHref = isExam ? `/exam-practice/${attempt.subjectId}` : `/study/${attempt.subjectId}`;

  if (attempt.status !== "completed" || !attempt.result) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">{attempt.contentTitle}</h1>
        <p className="text-muted">This attempt has not been submitted yet.</p>
        <Link href={isExam ? `/exam/${attempt.id}` : `/study/${attempt.subjectId}`} className={buttonClasses("primary")}>
          Continue attempt
        </Link>
      </section>
    );
  }

  async function retryAttempt() {
    if (!attempt || !attempt.result) return;
    setIsRetrying(true);
    setErrorMessage(null);
    try {
      const retry = createAttempt({
        mode: attempt.mode,
        contentId: attempt.contentId,
        contentTitle: attempt.contentTitle,
        subjectId: attempt.subjectId,
        questions: questionsFromAttempt(attempt),
        settings: attempt.settings,
        durationMinutes: attempt.durationMinutes,
      });
      await persistAttempt(retry);
      router.push(isExam ? `/exam/${retry.id}` : `/study/${attempt.subjectId}/topic/${attempt.contentId}`);
    } catch (caught) {
      setErrorMessage(caught instanceof Error ? caught.message : "A new attempt could not be created.");
      setIsRetrying(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-border pb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted">{isExam ? "Examination result" : "Practice result"}</p>
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{attempt.contentTitle}</h1>
        <p className="text-sm text-muted">
          Submitted {formatDateTime(attempt.submittedAt)} · Time taken {formatDuration(attempt.result.timeTakenSeconds)}
        </p>
      </header>

      <QuizResults result={attempt.result} />

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={retryAttempt} disabled={isRetrying} className={buttonClasses("primary")}>
          {isRetrying ? "Preparing..." : isExam ? "Retake examination" : "Practice again"}
        </button>
        <Link href={overviewHref} className={buttonClasses("secondary")}>
          Back to {isExam ? "examinations" : "subject topics"}
        </Link>
      </div>
      {errorMessage ? (
        <p role="alert" className="text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}

      <AnswerReview review={attempt.result.review} />
    </div>
  );
}
