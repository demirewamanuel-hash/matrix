import Link from "next/link";
import {
  ClipboardList,
  Clock3,
  FileQuestion,
  ArrowRight,
  BookOpen,
} from "lucide-react";

import { getExamsForUnit, getGradeById, getUnit } from "@/lib/content/registry";

import { RichText } from "@/components/math/rich-text";

type TopicExamProps = {
  unitId: string;
  subjectId: string;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function TopicExam({ unitId, subjectId }: TopicExamProps) {
  const exams = getExamsForUnit(unitId);

  const unit = getExamsForUnit(unitId).length > 0 ? getUnit(unitId) : undefined;

  const grade = unit ? getGradeById(unit.gradeId) : undefined;

  // Empty state
  if (exams.length === 0) {
    return (
      <section
        aria-labelledby="exam-heading"
        className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
            <ClipboardList aria-hidden="true" className="size-5 text-muted" />
          </div>

          <div className="space-y-2">
            <h2
              id="exam-heading"
              className="text-lg font-semibold text-foreground"
            >
              Unit examination
            </h2>

            <p className="text-sm leading-7 text-muted">
              No examinations are available for this unit yet. Continue studying
              the notes and practicing the questions to prepare for your
              assessment.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="exam-heading"
      className="mx-auto max-w-3xl space-y-5"
    >
      {/* Section header */}
      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface">
            <ClipboardList aria-hidden="true" className="size-5 text-muted" />
          </div>

          <div className="min-w-0">
            <h2
              id="exam-heading"
              className="text-lg font-semibold text-foreground"
            >
              Unit examination
            </h2>

            <p className="text-sm text-muted">
              {exams.length} examination
              {exams.length === 1 ? "" : "s"} available
            </p>
          </div>
        </div>

        <p className="text-sm leading-7 text-muted">
          Test your understanding of this unit with examination questions based
          on the learning material.
        </p>
      </header>

      {/* Exam cards */}
      <div className="space-y-3">
        {exams.map((exam) => (
          <article
            key={exam.id}
            className="group rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/50 sm:p-5"
          >
            <div className="flex flex-col gap-4">
              {/* Exam information */}
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                  <FileQuestion
                    aria-hidden="true"
                    className="size-5 text-muted"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <h3 className="text-base font-semibold leading-6 text-foreground">
                    <RichText text={exam.title} />
                  </h3>

                  <p className="text-sm leading-6 text-muted">
                    <RichText text={exam.description} />
                  </p>
                </div>
              </div>

              {/* Unit context */}
              {unit && (
                <div className="flex items-center gap-2 text-sm text-muted">
                  <BookOpen aria-hidden="true" className="size-4 shrink-0" />

                  <span className="min-w-0">
                    {grade?.title}
                    <span className="mx-1">·</span>
                    Unit {unit.order}: <RichText text={unit.title} />
                  </span>
                </div>
              )}

              {/* Exam statistics */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <Clock3 aria-hidden="true" className="size-4" />

                  <span>{exam.durationMinutes} minutes</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted">
                  <FileQuestion aria-hidden="true" className="size-4" />

                  <span>{exam.questions.length} questions</span>
                </div>

                {exam.sourceLabel && (
                  <span className="text-sm text-muted">{exam.sourceLabel}</span>
                )}
              </div>

              {/* Start examination */}
              <div className="flex justify-end">
                <Link
                  href={`/exam-practice/${subjectId}/${exam.id}`}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 ${focusRing}`}
                >
                  Start examination
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
