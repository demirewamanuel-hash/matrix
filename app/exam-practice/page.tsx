import Link from "next/link";
import { ArrowRight, ClipboardCheck, BookOpen } from "lucide-react";

import { getSubjectSummaries } from "@/lib/content/registry";

export const metadata = {
  title: "Exam practice | Matrix Prep",
};

export default function ExamPracticeIndexPage() {
  const summaries = getSubjectSummaries();

  const totalExams = summaries.reduce(
    (total, item) => total + item.examCount,
    0,
  );

  const availableSubjects = summaries.filter((item) => item.examCount > 0);

  return (
    <main className="space-y-8">
      {/* Page header */}
      <header className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted">
            Practice and assessment
          </p>

          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Exam practice
          </h1>

          <p className="max-w-2xl text-pretty leading-7 text-muted">
            Test your knowledge with timed examinations and receive
            automatically marked results when you submit.
          </p>
        </div>

        {/* Overview */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-border py-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck aria-hidden className="size-4 text-muted" />
            <span className="text-sm text-muted">
              <strong className="font-semibold text-foreground">
                {totalExams}
              </strong>{" "}
              {totalExams === 1 ? "examination" : "examinations"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <BookOpen aria-hidden className="size-4 text-muted" />
            <span className="text-sm text-muted">
              <strong className="font-semibold text-foreground">
                {availableSubjects.length}
              </strong>{" "}
              {availableSubjects.length === 1 ? "subject" : "subjects"}
            </span>
          </div>
        </div>
      </header>

      {/* Subject selection */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Choose a subject
          </h2>

          <span className="text-xs text-muted">
            {availableSubjects.length} available
          </span>
        </div>

        {availableSubjects.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
            {availableSubjects.map(({ subject, examCount }) => (
              <li key={subject.id}>
                <Link
                  href={`/exam-practice/${subject.id}`}
                  className="group flex min-h-28 items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                      <BookOpen aria-hidden className="size-5 text-muted" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="font-semibold text-foreground">
                        {subject.name}
                      </h3>

                      <p className="text-sm text-muted">
                        {examCount}{" "}
                        {examCount === 1 ? "examination" : "examinations"}{" "}
                        available
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    aria-hidden
                    className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-border bg-surface px-5 py-10 text-center">
            <ClipboardCheck aria-hidden className="mx-auto size-8 text-muted" />

            <h3 className="mt-3 font-semibold text-foreground">
              No examinations available
            </h3>

            <p className="mt-1 text-sm text-muted">
              Examinations will appear here when they are added.
            </p>

            <Link
              href="/study"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Explore study materials
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
