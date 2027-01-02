"use client";

import { useId } from "react";
import { AlertTriangle, CheckCircle2, Flag } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { QuizAttempt } from "@/types/attempt";

type SubmitConfirmationProps = {
  mode: QuizAttempt["mode"];
  totalQuestions: number;
  unansweredCount: number;
  markedCount: number;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function SubmitConfirmation({
  mode,
  totalQuestions,
  unansweredCount,
  markedCount,
  isPending,
  onCancel,
  onConfirm,
}: SubmitConfirmationProps) {
  const titleId = useId();
  const descriptionId = useId();

  const isExam = mode === "exam";
  const hasUnanswered = unansweredCount > 0;
  const hasMarked = markedCount > 0;
  const isBlankSubmission = totalQuestions > 0 && unansweredCount === totalQuestions;

  const ruleNote = isExam
    ? isBlankSubmission
      ? "This exam has no answers, so it will be recorded but will not count as a completed exam and will earn no XP."
      : "Submitting counts as completing this exam the first time, plus XP for each answered question."
    : hasUnanswered
      ? "Unanswered questions mean this quiz will not complete the topic or earn the topic XP."
      : "Every question is answered, so submitting completes the topic and earns the topic XP the first time.";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isPending) {
          onCancel();
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-xl sm:p-6"
      >
        {/* Dialog header */}
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-xl",
              hasUnanswered
                ? "bg-warning-soft text-warning"
                : "bg-background text-foreground",
            )}
          >
            {hasUnanswered ? (
              <AlertTriangle aria-hidden="true" className="size-5" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="size-5" />
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <h2 id={titleId} className="text-lg font-semibold text-foreground">
              {isExam ? "Submit this exam?" : "Complete this quiz?"}
            </h2>

            <p id={descriptionId} className="text-sm leading-6 text-muted">
              {isExam
                ? "Review your progress before submitting your exam."
                : "Review your answers before completing this quiz."}
            </p>
          </div>
        </div>

        {/* Submission overview */}
        <div className="space-y-3 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted">Unanswered questions</span>

            <span
              className={cn(
                "text-sm font-semibold tabular-nums",
                hasUnanswered ? "text-warning" : "text-foreground",
              )}
            >
              {unansweredCount}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm text-muted">
              <Flag aria-hidden="true" className="size-4" />
              Marked for review
            </span>

            <span className="text-sm font-semibold tabular-nums text-foreground">
              {markedCount}
            </span>
          </div>
        </div>

        {/* Submission warning */}
        <div className="space-y-2">
          <p className="text-sm leading-6 text-muted">
            {hasUnanswered
              ? "You still have unanswered questions. You can return and complete them before submitting."
              : "All questions have been answered."}{" "}
            Your answers will be locked after submission.
          </p>

          <p className="text-sm leading-6 text-foreground">{ruleNote}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            className={buttonClasses("secondary")}
            onClick={onCancel}
            disabled={isPending}
            autoFocus
          >
            Keep working
          </button>

          <button
            type="button"
            className={buttonClasses("primary")}
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending
              ? "Submitting..."
              : isExam
                ? "Submit exam"
                : "Complete quiz"}
          </button>
        </div>
      </div>
    </div>
  );
}
