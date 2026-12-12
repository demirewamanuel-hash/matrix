"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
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
  const baseId = useId();

  const resumable = attempts?.find(
    (attempt) => attempt.mode === "exam" && attempt.contentId === exam.id && attempt.status === "in_progress",
  );

  function updateSetting(key: "shuffleQuestions" | "shuffleOptions", value: boolean) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function startExam() {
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
      setErrorMessage(caught instanceof Error ? caught.message : "The examination could not be started.");
      setIsStarting(false);
    }
  }

  return (
    <section aria-labelledby={`${baseId}-heading`} className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <h2 id={`${baseId}-heading`} className="text-lg font-semibold text-foreground">
        Start this examination
      </h2>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold text-foreground">Options</legend>
        <label className="flex items-center gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            checked={settings.shuffleQuestions}
            onChange={(event) => updateSetting("shuffleQuestions", event.target.checked)}
            className="size-4 accent-primary"
          />
          Shuffle question order
        </label>
        <label className="flex items-center gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            checked={settings.shuffleOptions}
            onChange={(event) => updateSetting("shuffleOptions", event.target.checked)}
            className="size-4 accent-primary"
          />
          Shuffle answer options
        </label>
      </fieldset>

      {resumable ? (
        <p className="rounded-lg bg-warning-soft p-4 text-sm text-foreground">
          You have an unfinished attempt at this examination.{" "}
          <Link href={`/exam/${resumable.id}`} className="font-semibold text-primary underline-offset-4 hover:underline">
            Resume it
          </Link>
        </p>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}

      <button type="button" onClick={startExam} disabled={isStarting} className={buttonClasses("primary")}>
        {isStarting ? "Starting..." : "Start examination"}
      </button>
    </section>
  );
}
