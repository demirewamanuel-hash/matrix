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

const PRACTICE_SETTINGS = { shuffleQuestions: true, shuffleOptions: true };

export function TopicPractice({ topic, subjectId }: TopicPracticeProps) {
  const { data: attempts, error } = useAttempts();
  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (error) {
    return <p role="alert" className="text-danger">Your practice history could not be loaded.</p>;
  }

  if (!attempts) {
    return <p className="text-muted">Loading practice...</p>;
  }

  const topicStudyAttempts = attempts.filter((attempt) => attempt.mode === "study" && attempt.contentId === topic.id);
  const activeAttempt = topicStudyAttempts.find((attempt) => attempt.status === "in_progress") ?? null;

  if (activeAttempt) {
    return <QuizEngine key={activeAttempt.id} attempt={activeAttempt} questions={topic.questions} />;
  }

  const latestCompleted = topicStudyAttempts
    .filter((attempt) => attempt.status === "completed")
    .sort((a, b) => Date.parse(b.submittedAt ?? b.startedAt) - Date.parse(a.submittedAt ?? a.startedAt))[0];

  async function startPractice() {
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
      setErrorMessage(caught instanceof Error ? caught.message : "Practice could not be started.");
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <section aria-labelledby="practice-heading" className="mx-auto max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-2">
        <h2 id="practice-heading" className="text-lg font-semibold text-foreground">
          Practice questions
        </h2>
        <p className="text-pretty leading-7 text-muted">
          {topic.questions.length} questions in random order. Check each answer as you go, then complete the quiz to see your score.
        </p>
      </div>

      {latestCompleted ? (
        <div className="rounded-lg bg-background p-4 text-sm text-foreground">
          <p>
            Last attempt on {formatDateTime(latestCompleted.submittedAt)}: {latestCompleted.result?.percentage ?? 0}%
          </p>
          <Link href={`/results/${latestCompleted.id}`} className="mt-2 inline-block font-semibold text-primary underline-offset-4 hover:underline">
            Review that attempt
          </Link>
        </div>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}

      <button type="button" onClick={startPractice} disabled={isStarting} className={buttonClasses("primary")}>
        {isStarting ? "Starting..." : latestCompleted ? "Start new practice" : "Start practice"}
      </button>
    </section>
  );
}
