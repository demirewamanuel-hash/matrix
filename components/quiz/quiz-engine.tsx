"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { persistAttempt } from "@/hooks/use-attempts";
import { recordQuestionAnswers } from "@/hooks/use-activity";
import { GAMIFICATION_RULES_VERSION } from "@/lib/gamification/rules";
import {
  announceXpAward,
  createXpAwardNotice,
  readCurrentXpSnapshot,
} from "@/lib/gamification/xp-award";
import { QuestionCard } from "@/components/quiz/question-card";
import { QuestionNavigator } from "@/components/quiz/question-navigator";
import { QuizTimer } from "@/components/quiz/quiz-timer";
import { SubmitConfirmation } from "@/components/quiz/submit-confirmation";
import { buttonClasses } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import type {
  AnswerFeedback,
  AttemptResult,
  QuizAttempt,
} from "@/types/attempt";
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
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "The request could not be completed.";

    throw new Error(message);
  }

  return payload as T;
}

export function QuizEngine({
  attempt: initialAttempt,
  questions,
}: QuizEngineProps) {
  const router = useRouter();

  const [attempt, setAttempt] = useState(initialAttempt);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Keep the latest attempt available to asynchronous operations.
  const attemptRef = useRef<QuizAttempt>(initialAttempt);

  // Serialize writes to avoid older updates overwriting newer ones.
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const submittingRef = useRef(false);
  const checkingRef = useRef(false);

  const questionById = useMemo(
    () => new Map(questions.map((question) => [question.id, question])),
    [questions],
  );

  const total = attempt.questionOrder.length;

  const currentIndex = Math.min(
    Math.max(attempt.currentQuestionIndex, 0),
    Math.max(total - 1, 0),
  );

  const entry = attempt.questionOrder[currentIndex];
  const question = entry ? questionById.get(entry.questionId) : undefined;

  const isStudy = attempt.mode === "study";

  const answeredCount = attempt.questionOrder.filter(
    (item) => attempt.answers[item.questionId] != null,
  ).length;

  const unansweredCount = total - answeredCount;
  const markedCount = attempt.markedQuestions.length;

  const currentFeedback = entry
    ? (attempt.feedback[entry.questionId] ?? null)
    : null;

  const isLast = currentIndex === total - 1;

  const navigatorItems = attempt.questionOrder.map((item) => ({
    questionId: item.questionId,
    answered: attempt.answers[item.questionId] != null,
    marked: attempt.markedQuestions.includes(item.questionId),
  }));

  /**
   * Updates the local attempt immediately, then saves it.
   * Storage writes are queued to preserve update order.
   */
  function saveChanges(changes: Partial<QuizAttempt>): Promise<void> {
    if (submittingRef.current) {
      return Promise.resolve();
    }

    const nextAttempt: QuizAttempt = {
      ...attemptRef.current,
      ...changes,
    };

    attemptRef.current = nextAttempt;
    setAttempt(nextAttempt);
    setErrorMessage(null);

    const save = saveQueue.current
      .catch(() => undefined)
      .then(() => persistAttempt(nextAttempt));

    saveQueue.current = save;

    return save.catch((error: unknown) => {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Your progress could not be saved. Check that browser storage is available.",
      );

      throw error;
    });
  }

  function jumpTo(index: number) {
    if (submittingRef.current) return;

    const current = attemptRef.current;
    const target = current.questionOrder[index];

    if (!target) return;

    void saveChanges({
      currentQuestionIndex: index,
      visitedQuestions: Array.from(
        new Set([...current.visitedQuestions, target.questionId]),
      ),
    }).catch(() => undefined);
  }

  function selectOption(optionId: string) {
    if (submittingRef.current) return;

    const current = attemptRef.current;
    const currentEntry = current.questionOrder[current.currentQuestionIndex];

    if (!currentEntry) return;

    const feedback = { ...current.feedback };
    delete feedback[currentEntry.questionId];

    void saveChanges({
      answers: {
        ...current.answers,
        [currentEntry.questionId]: optionId,
      },
      feedback,
    }).catch(() => undefined);
  }

  function toggleMark() {
    if (submittingRef.current) return;

    const current = attemptRef.current;
    const currentEntry = current.questionOrder[current.currentQuestionIndex];

    if (!currentEntry) return;

    const isMarked = current.markedQuestions.includes(currentEntry.questionId);

    void saveChanges({
      markedQuestions: isMarked
        ? current.markedQuestions.filter((id) => id !== currentEntry.questionId)
        : [...current.markedQuestions, currentEntry.questionId],
    }).catch(() => undefined);
  }

  async function checkCurrentAnswer() {
    if (checkingRef.current || submittingRef.current) return;

    const current = attemptRef.current;
    const currentEntry = current.questionOrder[current.currentQuestionIndex];

    if (!currentEntry) return;

    const selectedOptionId = current.answers[currentEntry.questionId];

    if (!selectedOptionId) {
      setErrorMessage("Select an answer before checking it.");
      return;
    }

    checkingRef.current = true;
    setIsChecking(true);
    setErrorMessage(null);

    try {
      const feedback = await postJson<AnswerFeedback>("/api/practice/check", {
        topicId: current.contentId,
        questionId: currentEntry.questionId,
        selectedOptionId,
      });

      await saveQueue.current.catch(() => undefined);
      const xpBefore = readCurrentXpSnapshot();
      const latest = attemptRef.current;

      await saveChanges({
        feedback: {
          ...latest.feedback,
          [currentEntry.questionId]: feedback,
        },
      });

      await recordQuestionAnswers([
        {
          attemptId: latest.id,
          questionId: currentEntry.questionId,
          subjectId: latest.subjectId,
          contentId: latest.contentId,
          mode: latest.mode,
          correct: feedback.isCorrect,
        },
      ]).catch(() => undefined);

      const award = createXpAwardNotice(xpBefore, readCurrentXpSnapshot(), {
        title: feedback.isCorrect ? "Correct answer" : "Answer checked",
        context: latest.contentTitle,
      });

      if (award) announceXpAward(award);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The answer could not be checked.",
      );
    } finally {
      checkingRef.current = false;
      setIsChecking(false);
    }
  }

  async function submit() {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Finish all pending answer and navigation saves first.
      await saveQueue.current;

      const current = attemptRef.current;
      const submittedAt = new Date().toISOString();

      const result = await postJson<AttemptResult>("/api/attempts/grade", {
        contentId: current.contentId,
        mode: current.mode,
        questionOrder: current.questionOrder,
        answers: current.answers,
        startedAt: current.startedAt,
        submittedAt,
      });

      const completedAttempt: QuizAttempt = {
        ...current,
        status: "completed",
        rulesVersion: GAMIFICATION_RULES_VERSION,
        submittedAt,
        result,
      };

      const xpBefore = readCurrentXpSnapshot();

      await persistAttempt(completedAttempt);

      const answeredQuestions = result.review.flatMap((item) =>
        item.isCorrect === null
          ? []
          : [
              {
                attemptId: current.id,
                questionId: item.questionId,
                subjectId: current.subjectId,
                contentId: current.contentId,
                mode: current.mode,
                correct: item.isCorrect,
              },
            ],
      );

      await recordQuestionAnswers(answeredQuestions).catch(() => undefined);

      const award = createXpAwardNotice(xpBefore, readCurrentXpSnapshot(), {
        title: current.mode === "exam" ? "Exam submitted" : "Quiz completed",
        context: current.contentTitle,
      });

      if (award) announceXpAward(award);

      attemptRef.current = completedAttempt;
      setAttempt(completedAttempt);

      router.replace(`/results/${current.id}`);
    } catch (error) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setShowConfirm(false);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Your attempt could not be submitted. Please try again.",
      );
    }
  }

  function handleExpire() {
    void submit();
  }

  if (!question || !entry) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-danger/40 bg-danger-soft p-4 text-danger"
      >
        This attempt contains a question that is no longer available. Start a
        new attempt.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0 space-y-6">
        {/* Progress and timer */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4">
          <div className="min-w-48 flex-1">
            <ProgressBar
              value={(answeredCount / Math.max(total, 1)) * 100}
              label={`${answeredCount} of ${total} answered`}
            />
          </div>

          {attempt.mode === "exam" && attempt.deadlineAt ? (
            <QuizTimer
              deadlineAt={attempt.deadlineAt}
              onExpire={handleExpire}
            />
          ) : null}
        </div>

        {/* Current question */}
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

        {/* Error feedback */}
        {errorMessage ? (
          <p
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger-soft p-4 text-sm text-danger"
          >
            {errorMessage}
          </p>
        ) : null}

        {/* Question controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={buttonClasses("secondary")}
            onClick={() => jumpTo(currentIndex - 1)}
            disabled={currentIndex === 0 || isSubmitting}
          >
            Previous
          </button>

          <button
            type="button"
            className={buttonClasses("secondary")}
            onClick={() => jumpTo(currentIndex + 1)}
            disabled={isLast || isSubmitting}
          >
            Next
          </button>

          <button
            type="button"
            className={buttonClasses("ghost")}
            onClick={toggleMark}
            disabled={isSubmitting}
          >
            {attempt.markedQuestions.includes(entry.questionId)
              ? "Remove review mark"
              : "Mark for review"}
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
            {isSubmitting
              ? "Submitting..."
              : isStudy
                ? "Complete quiz"
                : "Submit exam"}
          </button>
        </div>
      </div>

      {/* Desktop question navigator */}
      <aside className="hidden lg:block">
        <div className="sticky top-6 rounded-xl border border-border bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Question navigator
          </h2>

          <QuestionNavigator
            items={navigatorItems}
            currentIndex={currentIndex}
            onJump={jumpTo}
          />
        </div>
      </aside>

      {/* Mobile question navigator */}
      <details className="rounded-xl border border-border bg-surface p-4 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-foreground">
          Question navigator
        </summary>

        <div className="mt-4">
          <QuestionNavigator
            items={navigatorItems}
            currentIndex={currentIndex}
            onJump={jumpTo}
          />
        </div>
      </details>

      {/* Submission confirmation */}
      {showConfirm ? (
        <SubmitConfirmation
          mode={attempt.mode}
          totalQuestions={total}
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
