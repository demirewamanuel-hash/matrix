"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { persistAttempt } from "@/hooks/use-attempts";
import { QuestionCard } from "@/components/quiz/question-card";
import { QuestionNavigator } from "@/components/quiz/question-navigator";
import { QuizTimer } from "@/components/quiz/quiz-timer";
import { SubmitConfirmation } from "@/components/quiz/submit-confirmation";
import { buttonClasses } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { AnswerFeedback, AttemptResult, QuizAttempt } from "@/types/attempt";
import type { PublicQuestion } from "@/types/question";

type QuizEngineProps = {
  attempt: QuizAttempt;
  questions: PublicQuestion[];
};

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
        ? payload.error
        : "The request could not be completed.";
    throw new Error(message);
  }
  return payload as T;
}

export function QuizEngine({ attempt, questions }: QuizEngineProps) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const submittingRef = useRef(false);

  const questionById = useMemo(
    () => new Map(questions.map((question) => [question.id, question])),
    [questions],
  );

  const total = attempt.questionOrder.length;
  const currentIndex = Math.min(Math.max(attempt.currentQuestionIndex, 0), Math.max(total - 1, 0));
  const entry = attempt.questionOrder[currentIndex];
  const question = entry ? questionById.get(entry.questionId) : undefined;
  const isStudy = attempt.mode === "study";
  const answeredCount = Object.values(attempt.answers).filter((value) => value !== null).length;
  const unansweredCount = total - answeredCount;
  const markedCount = attempt.markedQuestions.length;
  const currentFeedback = entry ? attempt.feedback[entry.questionId] ?? null : null;

  const navigatorItems = attempt.questionOrder.map((item) => ({
    questionId: item.questionId,
    answered: attempt.answers[item.questionId] !== null && attempt.answers[item.questionId] !== undefined,
    marked: attempt.markedQuestions.includes(item.questionId),
  }));

  function saveChanges(changes: Partial<QuizAttempt>) {
    setErrorMessage(null);
    persistAttempt({ ...attempt, ...changes }).catch(() => {
      setErrorMessage("Your progress could not be saved. Check that browser storage is available.");
    });
  }

  function jumpTo(index: number) {
    const target = attempt.questionOrder[index];
    if (!target) return;
    saveChanges({
      currentQuestionIndex: index,
      visitedQuestions: Array.from(new Set([...attempt.visitedQuestions, target.questionId])),
    });
  }

  function selectOption(optionId: string) {
    if (!entry) return;
    const feedback = { ...attempt.feedback };
    delete feedback[entry.questionId];
    saveChanges({
      answers: { ...attempt.answers, [entry.questionId]: optionId },
      feedback,
    });
  }

  function toggleMark() {
    if (!entry) return;
    const isMarked = attempt.markedQuestions.includes(entry.questionId);
    saveChanges({
      markedQuestions: isMarked
        ? attempt.markedQuestions.filter((id) => id !== entry.questionId)
        : [...attempt.markedQuestions, entry.questionId],
    });
  }

  async function checkCurrentAnswer() {
    if (!entry) return;
    const selectedOptionId = attempt.answers[entry.questionId];
    if (!selectedOptionId) {
      setErrorMessage("Select an answer before checking it.");
      return;
    }

    setIsChecking(true);
    setErrorMessage(null);
    try {
      const feedback = await postJson<AnswerFeedback>("/api/practice/check", {
        topicId: attempt.contentId,
        questionId: entry.questionId,
        selectedOptionId,
      });
      saveChanges({ feedback: { ...attempt.feedback, [entry.questionId]: feedback } });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The answer could not be checked.");
    } finally {
      setIsChecking(false);
    }
  }

  async function submit() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const submittedAt = new Date().toISOString();
      const result = await postJson<AttemptResult>("/api/attempts/grade", {
        contentId: attempt.contentId,
        mode: attempt.mode,
        questionOrder: attempt.questionOrder,
        answers: attempt.answers,
        startedAt: attempt.startedAt,
        submittedAt,
      });
      await persistAttempt({ ...attempt, status: "completed", submittedAt, result });
      router.replace(`/results/${attempt.id}`);
    } catch (error) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setShowConfirm(false);
      setErrorMessage(error instanceof Error ? error.message : "Your attempt could not be submitted.");
    }
  }

  const handleExpire = () => {
    void submit();
  };

  if (!question || !entry) {
    return (
      <p role="alert" className="rounded-xl border border-danger/40 bg-danger-soft p-4 text-danger">
        This attempt contains a question that is no longer available. Start a new attempt.
      </p>
    );
  }

  const isLast = currentIndex === total - 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4">
          <div className="min-w-48 flex-1">
            <ProgressBar value={(answeredCount / Math.max(total, 1)) * 100} label={`${answeredCount} of ${total} answered`} />
          </div>
          {attempt.mode === "exam" && attempt.deadlineAt ? (
            <QuizTimer deadlineAt={attempt.deadlineAt} onExpire={handleExpire} />
          ) : null}
        </div>

        <QuestionCard
          position={currentIndex + 1}
          total={total}
          question={question}
          optionIds={entry.optionIds}
          selectedOptionId={attempt.answers[entry.questionId] ?? null}
          feedback={isStudy ? currentFeedback : null}
          marked={attempt.markedQuestions.includes(entry.questionId)}
          onSelect={selectOption}
        />

        {errorMessage ? (
          <p role="alert" className="rounded-xl border border-danger/40 bg-danger-soft p-4 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={buttonClasses("secondary")}
            onClick={() => jumpTo(currentIndex - 1)}
            disabled={currentIndex === 0}
          >
            Previous
          </button>
          <button
            type="button"
            className={buttonClasses("secondary")}
            onClick={() => jumpTo(currentIndex + 1)}
            disabled={isLast}
          >
            Next
          </button>
          <button type="button" className={buttonClasses("ghost")} onClick={toggleMark}>
            {attempt.markedQuestions.includes(entry.questionId) ? "Remove review mark" : "Mark for review"}
          </button>
          {isStudy ? (
            <button
              type="button"
              className={buttonClasses("secondary")}
              onClick={checkCurrentAnswer}
              disabled={isChecking || isSubmitting}
            >
              {isChecking ? "Checking..." : "Check answer"}
            </button>
          ) : null}
          <button
            type="button"
            className={buttonClasses("primary", "sm:ml-auto")}
            onClick={() => setShowConfirm(true)}
            disabled={isSubmitting}
          >
            {isStudy ? "Complete quiz" : "Submit exam"}
          </button>
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-6 rounded-xl border border-border bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Question navigator</h2>
          <QuestionNavigator items={navigatorItems} currentIndex={currentIndex} onJump={jumpTo} />
        </div>
      </aside>

      <details className="rounded-xl border border-border bg-surface p-4 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-foreground">Question navigator</summary>
        <div className="mt-4">
          <QuestionNavigator items={navigatorItems} currentIndex={currentIndex} onJump={jumpTo} />
        </div>
      </details>

      {showConfirm ? (
        <SubmitConfirmation
          mode={attempt.mode}
          unansweredCount={unansweredCount}
          markedCount={markedCount}
          isPending={isSubmitting}
          onCancel={() => setShowConfirm(false)}
          onConfirm={submit}
        />
      ) : null}
    </div>
  );
}
