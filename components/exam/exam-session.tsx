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
  if (!response.ok) throw new Error("The examination could not be loaded.");
  return (await response.json()) as PublicExam;
}

export function ExamSession({ attemptId }: ExamSessionProps) {
  const router = useRouter();
  const { attempt, isLoading, hasError } = useAttempt(attemptId);
  const isCompleted = attempt?.status === "completed";
  const { data: exam, error: examError } = useSWR(
    attempt && attempt.mode === "exam" ? `/api/exams/${attempt.contentId}` : null,
    fetchExam,
  );

  useEffect(() => {
    if (isCompleted) router.replace(`/results/${attemptId}`);
  }, [isCompleted, attemptId, router]);

  if (hasError) {
    return <p role="alert" className="text-danger">Your examination could not be loaded.</p>;
  }

  if (isLoading) {
    return <p className="text-muted">Loading examination...</p>;
  }

  if (!attempt || attempt.mode !== "exam") {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">Examination not found</h1>
        <p className="text-muted">This attempt is not available on this device.</p>
        <Link href="/exam-practice" className={buttonClasses("secondary")}>
          Browse examinations
        </Link>
      </section>
    );
  }

  if (examError) {
    return <p role="alert" className="text-danger">{examError.message}</p>;
  }

  if (!exam) {
    return <p className="text-muted">Loading questions...</p>;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground">{exam.title}</h1>
        <p className="text-sm text-muted">Answer every question, then submit before the timer ends.</p>
      </header>
      <QuizEngine key={attempt.id} attempt={attempt} questions={exam.questions} />
    </div>
  );
}
