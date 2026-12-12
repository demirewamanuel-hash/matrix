import Link from "next/link";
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

      {grades.map((grade) => (
        <section key={grade.id} aria-labelledby={`grade-${grade.id}`} className="space-y-6">
          <h2 id={`grade-${grade.id}`} className="text-xl font-semibold text-foreground">
            {grade.title}
          </h2>
          {getUnitsForGrade(grade.id).map((unit) => (
            <div key={unit.id} className="space-y-3 rounded-xl border border-border bg-surface p-5">
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-foreground">{unit.title}</h3>
                <p className="text-pretty text-sm leading-6 text-muted">{unit.description}</p>
              </div>
              <ul className="divide-y divide-border">
                {getTopicsForUnit(unit.id).map((topic) => (
                  <li key={topic.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <Link
                      href={`/study/${subject.id}/topic/${topic.id}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {topic.title}
                    </Link>
                    <TopicStatus topicId={topic.id} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
