import Link from "next/link";
import { ChevronDown, ClipboardList, BookOpen, Layers3 } from "lucide-react";
import { notFound } from "next/navigation";

import { TopicStatus } from "@/components/study/topic-status";
import { RichText } from "@/components/math/rich-text";

import {
  getExamsForUnit,
  getGradesForSubject,
  getSubject,
  getSubjects,
  getTopicsForUnit,
  getUnitsForGrade,
} from "@/lib/content/registry";

type SubjectStudyPageProps = {
  params: Promise<{ subjectId: string }>;
};

export function generateStaticParams() {
  return getSubjects().map((subject) => ({
    subjectId: subject.id,
  }));
}

export async function generateMetadata({ params }: SubjectStudyPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);

  return {
    title: subject ? `${subject.name} | matrix` : "Subject | matrix",
  };
}

export default async function SubjectStudyPage({
  params,
}: SubjectStudyPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);

  if (!subject) notFound();

  const grades = getGradesForSubject(subject.id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      {/* Page header */}
      <header className="space-y-3">
        <Link
          href="/study"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span aria-hidden="true">←</span>
          Study and practice
        </Link>

        <div className="space-y-2">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <RichText text={subject.name} />
          </h1>

          <p className="max-w-2xl text-sm leading-7 text-muted sm:text-base">
            <RichText text={subject.description} />
          </p>
        </div>
      </header>

      {/* Grade sections */}
      <section aria-label="Available grades" className="space-y-4">
        {grades.map((grade) => {
          const units = getUnitsForGrade(grade.id);

          const topicCount = units.reduce(
            (total, unit) => total + getTopicsForUnit(unit.id).length,
            0,
          );

          const examCount = units.reduce(
            (total, unit) => total + getExamsForUnit(unit.id).length,
            0,
          );

          return (
            <details
              key={grade.id}
              className="group overflow-hidden rounded-2xl border border-border bg-surface"
            >
              {/* Grade header */}
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:p-5 [&::-webkit-details-marker]:hidden">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                    <BookOpen
                      aria-hidden="true"
                      className="size-5 text-foreground"
                    />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-foreground sm:text-lg">
                      {grade.title}
                    </h2>

                    <p className="mt-1 text-xs text-muted sm:text-sm">
                      {units.length} units
                      <span className="mx-2">·</span>
                      {topicCount} topics
                      {examCount > 0 && (
                        <>
                          <span className="mx-2">·</span>
                          {examCount} exams
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
                />
              </summary>

              {/* Units */}
              <div className="space-y-3 border-t border-border p-3 sm:p-5">
                {units.map((unit) => {
                  const topics = getTopicsForUnit(unit.id);
                  const exams = getExamsForUnit(unit.id);

                  return (
                    <details
                      key={unit.id}
                      className="group/unit overflow-hidden rounded-xl border border-border bg-background"
                    >
                      {/* Unit header */}
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-4 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-4 [&::-webkit-details-marker]:hidden">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface">
                            <Layers3
                              aria-hidden="true"
                              className="size-4 text-muted"
                            />
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-semibold text-foreground">
                              Unit {unit.order}: <RichText text={unit.title} />
                            </h3>

                            <p className="mt-1 text-xs text-muted">
                              {topics.length} topics
                              {exams.length > 0 && (
                                <>
                                  <span className="mx-2">·</span>
                                  {exams.length} examinations
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <ChevronDown
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted transition-transform duration-200 group-open/unit:rotate-180"
                        />
                      </summary>

                      {/* Unit content */}
                      <div className="space-y-4 border-t border-border px-3 py-4 sm:px-4">
                        {unit.description && (
                          <p className="text-sm leading-6 text-muted">
                            <RichText text={unit.description} />
                          </p>
                        )}

                        {/* Topics */}
                        {topics.length > 0 && (
                          <section aria-label={`Topics in unit ${unit.order}`}>
                            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                              Learning topics
                            </h4>

                            <ul className="divide-y divide-border">
                              {topics.map((topic, index) => (
                                <li
                                  key={topic.id}
                                  className="flex items-center justify-between gap-3 py-3"
                                >
                                  <Link
                                    href={`/study/${subject.id}/topic/${topic.id}`}
                                    className="group/topic flex min-w-0 flex-1 items-center gap-3 rounded-md text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                                  >
                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border text-xs text-muted">
                                      {index + 1}
                                    </span>

                                    <span className="min-w-0 transition-colors group-hover/topic:text-primary">
                                      <RichText text={topic.title} />
                                    </span>
                                  </Link>

                                  <div className="shrink-0">
                                    <TopicStatus topicId={topic.id} />
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}

                        {/* Unit examinations */}
                        {exams.length > 0 && (
                          <section className="space-y-3 border-t border-border pt-4">
                            <div className="flex items-center gap-2">
                              <ClipboardList
                                aria-hidden="true"
                                className="size-4 text-muted"
                              />

                              <h4 className="text-sm font-semibold text-foreground">
                                Unit examinations
                              </h4>
                            </div>

                            <div className="space-y-2">
                              {exams.map((exam) => (
                                <Link
                                  key={exam.id}
                                  href={`/exam-practice/${subject.id}/${exam.id}`}
                                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-primary/40 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-foreground">
                                      <RichText text={exam.title} />
                                    </p>

                                    <p className="mt-1 text-xs text-muted">
                                      {exam.durationMinutes} minutes
                                      <span className="mx-2">·</span>
                                      {exam.questions.length} questions
                                    </p>
                                  </div>

                                  <span className="shrink-0 text-sm font-medium text-primary">
                                    Start
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </section>
                        )}
                      </div>
                    </details>
                  );
                })}

                {units.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted">
                    No units available for this grade yet.
                  </p>
                )}
              </div>
            </details>
          );
        })}
      </section>
    </div>
  );
}
