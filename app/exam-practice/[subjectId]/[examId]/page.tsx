import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock3,
  ClipboardList,
  CalendarDays,
  BookOpen,
  Info,
} from "lucide-react";

import { StartExamForm } from "@/components/exam/start-exam-form";

import { getExam, getSubject } from "@/lib/content/registry";

import { toPublicExam } from "@/lib/content/public";

type ExamPageProps = {
  params: Promise<{
    subjectId: string;
    examId: string;
  }>;
};

export async function generateMetadata({ params }: ExamPageProps) {
  const { examId } = await params;
  const exam = getExam(examId);

  return {
    title: exam ? `${exam.title} | Matrix Prep` : "Examination | Matrix Prep",
  };
}

export default async function ExamStartPage({ params }: ExamPageProps) {
  const { subjectId, examId } = await params;

  const exam = getExam(examId);
  const subject = getSubject(subjectId);

  if (!exam || !subject || exam.subjectId !== subject.id) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-8">
      {/* Navigation */}
      <nav aria-label="Breadcrumb">
        <Link
          href={`/exam-practice/${subject.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {subject.name} examinations
        </Link>
      </nav>

      {/* Examination information */}
      <header className="space-y-5">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {exam.sourceLabel}
          </p>

          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {exam.title}
          </h1>

          {exam.description && (
            <p className="max-w-2xl text-pretty leading-7 text-muted">
              {exam.description}
            </p>
          )}
        </div>

        {/* Exam metadata */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-4">
            <Clock3 aria-hidden className="size-5 text-muted" />

            <p className="mt-3 text-xl font-semibold tabular-nums text-foreground">
              {exam.durationMinutes}
            </p>

            <p className="mt-1 text-xs text-muted">Minutes</p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <ClipboardList aria-hidden className="size-5 text-muted" />

            <p className="mt-3 text-xl font-semibold tabular-nums text-foreground">
              {exam.questions.length}
            </p>

            <p className="mt-1 text-xs text-muted">Questions</p>
          </div>

          <div className="col-span-2 rounded-xl border border-border bg-surface p-4 sm:col-span-1">
            <CalendarDays aria-hidden className="size-5 text-muted" />

            <p className="mt-3 text-xl font-semibold tabular-nums text-foreground">
              {exam.year ?? "N/A"}
            </p>

            <p className="mt-1 text-xs text-muted">Examination year</p>
          </div>
        </div>
      </header>

      {/* Instructions */}
      <section
        aria-labelledby="instructions-heading"
        className="space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
            <Info aria-hidden className="size-5 text-muted" />
          </div>

          <div>
            <h2
              id="instructions-heading"
              className="font-semibold text-foreground"
            >
              Examination instructions
            </h2>

            <p className="mt-0.5 text-xs text-muted">
              Read carefully before starting.
            </p>
          </div>
        </div>

        <ul className="space-y-3">
          {exam.instructions.map((instruction, index) => (
            <li
              key={instruction}
              className="flex items-start gap-3 text-sm leading-6 text-foreground"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border text-xs font-medium text-muted">
                {index + 1}
              </span>

              <span className="min-w-0 pt-0.5">{instruction}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Start examination */}
      <section
        aria-labelledby="start-exam-heading"
        className="space-y-4 border-t border-border pt-6"
      >
        <div className="space-y-1">
          <h2
            id="start-exam-heading"
            className="text-lg font-semibold text-foreground"
          >
            Ready to begin?
          </h2>

          <p className="text-sm leading-6 text-muted">
            Make sure you are ready before starting. Your examination will
            follow the time limit and instructions above.
          </p>
        </div>

        <StartExamForm exam={toPublicExam(exam)} />
      </section>
    </main>
  );
}
