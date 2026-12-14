import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { TopicStatus } from "@/components/study/topic-status";
import {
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
  return getSubjects().map((subject) => ({ subjectId: subject.id }));
}

export async function generateMetadata({ params }: SubjectStudyPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);
  return { title: subject ? `${subject.name} | matrix` : "Subject | matrix" };
}

export default async function SubjectStudyPage({ params }: SubjectStudyPageProps) {
  const { subjectId } = await params;
  const subject = getSubject(subjectId);
  if (!subject) notFound();

  const grades = getGradesForSubject(subject.id);

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted">
          <Link href="/study" className="underline-offset-4 hover:underline">
            Study and practice
          </Link>
        </p>
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">{subject.name}</h1>
        <p className="text-pretty text-muted">{subject.description}</p>
      </header>

      <div className="space-y-3">
        {grades.map((grade) => {
          const units = getUnitsForGrade(grade.id);
          const topicCount = units.reduce((total, unit) => total + getTopicsForUnit(unit.id).length, 0);

          return (
            <details key={grade.id} className="group rounded-xl border border-border bg-surface">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-5 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block text-lg font-semibold text-foreground">{grade.title}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {units.length} {units.length === 1 ? "unit" : "units"} · {topicCount} {topicCount === 1 ? "topic" : "topics"}
                  </span>
                </span>
                <ChevronDown aria-hidden className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>

              <div className="space-y-3 border-t border-border p-4 sm:p-5">
                {units.map((unit) => {
                  const topics = getTopicsForUnit(unit.id);

                  return (
                    <details key={unit.id} className="group/unit rounded-lg border border-border">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-4 py-3 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0">
                          <span className="block font-semibold text-foreground">
                            Unit {unit.order}: {unit.title}
                          </span>
                          <span className="mt-1 block text-sm text-muted">
                            {topics.length} {topics.length === 1 ? "topic" : "topics"}
                          </span>
                        </span>
                        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted transition-transform group-open/unit:rotate-180" />
                      </summary>

                      <div className="border-t border-border px-4 py-2">
                        <p className="pb-2 pt-2 text-sm leading-6 text-muted">{unit.description}</p>
                        <ul className="divide-y divide-border">
                          {topics.map((topic) => (
                            <li key={topic.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                              <Link
                                href={`/study/${subject.id}/topic/${topic.id}`}
                                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                              >
                                {topic.title}
                              </Link>
                              <TopicStatus topicId={topic.id} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
