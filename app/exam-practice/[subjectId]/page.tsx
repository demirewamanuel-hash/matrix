import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock3, ClipboardList, BookOpen } from "lucide-react";

import {
  getExamsForSubject,
  getGradeById,
  getSubject,
  getUnit,
} from "@/lib/content/registry";

type SubjectExamPageProps = {
  params: Promise<{ subjectId: string }>;
};

export async function generateMetadata({ params }: SubjectExamPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);

  return {
    title: subject
      ? `${subject.name} examinations | Matrix Prep`
      : "Examinations | Matrix Prep",
  };
}

export default async function SubjectExamPage({
  params,
}: SubjectExamPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);

  if (!subject) notFound();

  const exams = getExamsForSubject(subject.id);

  const totalQuestions = exams.reduce(
    (total, exam) => total + exam.questions.length,
    0,
  );

  const totalDuration = exams.reduce(
    (total, exam) => total + exam.durationMinutes,
    0,
  );

  return (
    <main className="space-y-8">
      {/* Header */}
      <header className="space-y-4">
        <nav aria-label="Breadcrumb">
          <Link
            href="/exam-practice"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Exam practice
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{subject.name}</span>
          </Link>
        </nav>

        <div className="space-y-2">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {subject.name} examinations
          </h1>

          <p className="max-w-2xl text-pretty leading-7 text-muted">
            Select an examination to test your knowledge under timed conditions.
            Your answers will be marked automatically when you submit.
          </p>
        </div>

        {/* Examination overview */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-border py-4">
          <div className="flex items-center gap-2">
            <ClipboardList aria-hidden className="size-4 text-muted" />
            <span className="text-sm text-muted">
              <strong className="font-semibold text-foreground">
                {exams.length}
              </strong>{" "}
              {exams.length === 1 ? "examination" : "examinations"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <BookOpen aria-hidden className="size-4 text-muted" />
            <span className="text-sm text-muted">
              <strong className="font-semibold text-foreground">
                {totalQuestions}
              </strong>{" "}
              questions
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock3 aria-hidden className="size-4 text-muted" />
            <span className="text-sm text-muted">
              <strong className="font-semibold text-foreground">
                {totalDuration}
              </strong>{" "}
              total minutes
            </span>
          </div>
        </div>
      </header>

      {/* Examination list */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Available examinations
          </h2>

          <span className="text-xs text-muted">{exams.length} available</span>
        </div>

        {exams.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface px-5 py-10 text-center">
            <ClipboardList aria-hidden className="mx-auto size-8 text-muted" />

            <h3 className="mt-3 font-semibold text-foreground">
              No examinations available
            </h3>

            <p className="mt-1 text-sm text-muted">
              Examinations for this subject have not been added yet.
            </p>

            <Link
              href="/study"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Explore study materials
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {exams.map((exam) => {
              const unit = exam.unitId ? getUnit(exam.unitId) : undefined;

              const grade = unit ? getGradeById(unit.gradeId) : undefined;

              return (
                <li key={exam.id}>
                  <Link
                    href={`/exam-practice/${subject.id}/${exam.id}`}
                    className="group flex h-full min-h-52 flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
                  >
                    {/* Card heading */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold leading-6 text-foreground">
                          {exam.title}
                        </h3>
                      </div>

                      <ArrowRight
                        aria-hidden
                        className="mt-0.5 size-5 shrink-0 text-muted transition-transform group-hover:translate-x-1"
                      />
                    </div>

                    {/* Description */}
                    {exam.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">
                        {exam.description}
                      </p>
                    )}

                    {/* Unit information */}
                    {unit && (
                      <div className="mt-4 flex items-start gap-2">
                        <BookOpen
                          aria-hidden
                          className="mt-0.5 size-4 shrink-0 text-muted"
                        />

                        <span className="text-sm text-muted">
                          {grade?.title}
                          {" · "}
                          Unit {unit.order}: {unit.title}
                        </span>
                      </div>
                    )}

                    {/* Examination metadata */}
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                        <Clock3 aria-hidden className="size-3.5" />
                        {exam.durationMinutes} min
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                        <ClipboardList aria-hidden className="size-3.5" />
                        {exam.questions.length} questions
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
