"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { persistAttempt, useAttempts } from "@/hooks/use-attempts";
import { buttonClasses } from "@/components/ui/button";
import { createAttempt } from "@/lib/quiz/create-attempt";
import type { ExamSettings } from "@/types/attempt";
import type { PublicExam } from "@/types/exam";

type StartExamFormProps = {
  exam: PublicExam;
};

export function StartExamForm({ exam }: StartExamFormProps) {
  const router = useRouter();
  const { data: attempts } = useAttempts();

  const [settings, setSettings] = useState<ExamSettings>(exam.settings);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Prevent multiple submissions before React updates the button state.
  const startLock = useRef(false);
  const baseId = useId();

  const resumable = attempts?.find(
    (attempt) =>
      attempt.mode === "exam" &&
      attempt.contentId === exam.id &&
      attempt.status === "in_progress",
  );

  function updateSetting(
    key: "shuffleQuestions" | "shuffleOptions",
    value: boolean,
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function startExam() {
    if (startLock.current || isStarting) return;

    startLock.current = true;
    setIsStarting(true);
    setErrorMessage(null);

    try {
      const attempt = createAttempt({
        mode: "exam",
        contentId: exam.id,
        contentTitle: exam.title,
        subjectId: exam.subjectId,
        questions: exam.questions,
        settings,
        durationMinutes: exam.durationMinutes,
      });

      await persistAttempt(attempt);

      router.push(`/exam/${attempt.id}`);
    } catch (caught) {
      setErrorMessage(
        caught instanceof Error
          ? caught.message
          : "The examination could not be started. Please try again.",
      );

      startLock.current = false;
      setIsStarting(false);
    }
  }

  return (
    <section
      aria-labelledby={`${baseId}-heading`}
      className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="space-y-1">
        <h2
          id={`${baseId}-heading`}
          className="text-lg font-semibold text-foreground"
        >
          Start this examination
        </h2>

        <p className="text-sm text-muted">
          Configure your examination preferences before starting.
        </p>
      </div>

      {/* Existing attempt */}
      {resumable && (
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Unfinished examination
            </p>
            <p className="text-sm text-muted">
              You already have an attempt in progress. Resume it to continue
              where you left off.
            </p>
          </div>

          <Link
            href={`/exam/${resumable.id}`}
            className={`${buttonClasses("secondary")} shrink-0`}
          >
            Resume examination
          </Link>
        </div>
      )}

      {/* Examination settings */}
      <fieldset
        disabled={isStarting}
        className="space-y-4"
        aria-describedby={`${baseId}-options-description`}
      >
        <legend className="text-sm font-semibold text-foreground">
          Examination options
        </legend>

        <p id={`${baseId}-options-description`} className="text-sm text-muted">
          Choose how questions and answer options are presented.
        </p>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            checked={settings.shuffleQuestions}
            onChange={(event) =>
              updateSetting("shuffleQuestions", event.target.checked)
            }
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />

          <span>
            <span className="block font-medium">Shuffle question order</span>
            <span className="mt-0.5 block text-muted">
              Present questions in a different order.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            checked={settings.shuffleOptions}
            onChange={(event) =>
              updateSetting("shuffleOptions", event.target.checked)
            }
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />

          <span>
            <span className="block font-medium">Shuffle answer options</span>
            <span className="mt-0.5 block text-muted">
              Randomize the position of answer choices.
            </span>
          </span>
        </label>
      </fieldset>

      {/* Error feedback */}
      {errorMessage && (
        <p
          id={`${baseId}-error`}
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger/5 p-3 text-sm text-danger"
        >
          {errorMessage}
        </p>
      )}

      {/* Start action */}
      <div className="space-y-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={startExam}
          disabled={isStarting}
          aria-describedby={errorMessage ? `${baseId}-error` : undefined}
          className={`${buttonClasses("primary")} w-full sm:w-auto`}
        >
          {isStarting ? (
            <>
              <span
                aria-hidden="true"
                className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
              />
              Starting examination...
            </>
          ) : (
            "Start examination"
          )}
        </button>

        {isStarting && (
          <p role="status" className="text-xs text-muted">
            Preparing your examination. Please wait.
          </p>
        )}
      </div>
    </section>
  );
}
