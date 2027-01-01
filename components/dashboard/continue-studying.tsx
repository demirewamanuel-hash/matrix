import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { Meter } from "@/components/dashboard/meter";
import type { ContinueSession } from "@/lib/gamification/dashboard-summary";

type ContinueStudyingProps = {
  session: ContinueSession | null;
  subjectName?: string;
};

export function ContinueStudying({ session, subjectName }: ContinueStudyingProps) {
  if (!session) {
    return (
      <section
        aria-labelledby="continue-heading"
        className="flex flex-col justify-between gap-5 rounded-2xl border border-dashed border-border bg-surface p-5 sm:p-6 lg:col-span-2"
      >
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen aria-hidden="true" className="size-5" />
          </span>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Continue studying
            </p>

            <h2
              id="continue-heading"
              className="text-balance text-xl font-semibold tracking-tight text-foreground"
            >
              Start your first session
            </h2>

            <p className="max-w-md text-pretty text-sm leading-6 text-muted">
              Choose a topic, read the notes and test yourself with practice
              questions. Your progress is saved as you go.
            </p>
          </div>
        </div>

        <div>
          <Link
            href="/study"
            className={cn(buttonClasses("primary"), "w-full sm:w-auto")}
          >
            Browse topics
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    );
  }

  const isExam = session.mode === "exam";
  const isInProgress = session.status === "in_progress";
  const progressLabel = isInProgress
    ? `${session.answeredCount} of ${session.totalQuestions} questions answered`
    : `Completed · ${session.percent}% score`;

  return (
    <section
      aria-labelledby="continue-heading"
      className="flex flex-col gap-5 rounded-2xl border border-primary/30 bg-surface p-5 sm:p-6 lg:col-span-2"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          {isExam ? (
            <ClipboardList aria-hidden="true" className="size-5" />
          ) : (
            <BookOpen aria-hidden="true" className="size-5" />
          )}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {isInProgress ? "Continue studying" : "Last studied"}
          </p>

          <h2
            id="continue-heading"
            className="break-words text-balance text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            {session.title}
          </h2>

          <p className="text-sm text-muted">
            {isExam ? "Exam" : "Practice"}
            {subjectName ? ` · ${subjectName}` : ""}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Meter
          value={session.percent}
          label={isExam ? "Exam progress" : "Topic progress"}
          valueText={progressLabel}
        />

        <p className="text-sm text-muted">{progressLabel}</p>
      </div>

      <div className="mt-auto">
        <Link
          href={session.href}
          className={cn(buttonClasses("primary"), "w-full sm:w-auto")}
        >
          {session.actionLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
