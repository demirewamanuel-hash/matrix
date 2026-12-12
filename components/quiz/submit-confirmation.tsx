"use client";

import { useId } from "react";
import { buttonClasses } from "@/components/ui/button";
import type { QuizAttempt } from "@/types/attempt";

type SubmitConfirmationProps = {
  mode: QuizAttempt["mode"];
  unansweredCount: number;
  markedCount: number;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function SubmitConfirmation({
  mode,
  unansweredCount,
  markedCount,
  isPending,
  onCancel,
  onConfirm,
}: SubmitConfirmationProps) {
  const titleId = useId();
  const descriptionId = useId();
  const isExam = mode === "exam";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md space-y-4 rounded-xl border border-border bg-surface p-6 shadow-lg"
      >
        <h2 id={titleId} className="text-lg font-semibold text-foreground">
          {isExam ? "Submit this exam?" : "Complete this quiz?"}
        </h2>
        <p id={descriptionId} className="text-pretty leading-7 text-muted">
          {unansweredCount > 0
            ? `${unansweredCount} question${unansweredCount === 1 ? " is" : "s are"} unanswered.`
            : "Every question has an answer."}{" "}
          {markedCount > 0 ? `${markedCount} question${markedCount === 1 ? " is" : "s are"} marked for review. ` : ""}
          After submission, your answers are locked.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className={buttonClasses("secondary")} onClick={onCancel} autoFocus disabled={isPending}>
            Keep working
          </button>
          <button type="button" className={buttonClasses("primary")} onClick={onConfirm} disabled={isPending}>
            {isPending ? "Submitting..." : isExam ? "Submit exam" : "Complete quiz"}
          </button>
        </div>
      </div>
    </div>
  );
}
