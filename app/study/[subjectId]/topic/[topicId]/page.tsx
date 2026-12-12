import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteRenderer } from "@/components/notes/note-renderer";
import { TopicPractice } from "@/components/study/topic-practice";
import { TopicTabs } from "@/components/study/topic-tabs";
import {
  getGradeById,
  getGradesForSubject,
  getSubject,
  getSubjects,
  getTopic,
  getTopicsForUnit,
  getUnit,
  getUnitsForGrade,
} from "@/lib/content/registry";
import { toPublicTopic } from "@/lib/content/public";

type TopicPageProps = {
  params: Promise<{ subjectId: string; topicId: string }>;
};

export function generateStaticParams() {
  return getSubjects().flatMap((subject) =>
    getGradesForSubject(subject.id).flatMap((grade) =>
      getUnitsForGrade(grade.id).flatMap((unit) =>
        getTopicsForUnit(unit.id).map((topic) => ({ subjectId: subject.id, topicId: topic.id })),
      ),
    ),
  );
}

export async function generateMetadata({ params }: TopicPageProps) {
  const { topicId } = await params;
  const topic = getTopic(topicId);
  return { title: topic ? `${topic.title} | matrix` : "Topic | matrix" };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { subjectId, topicId } = await params;
  const topic = getTopic(topicId);
  const unit = topic ? getUnit(topic.unitId) : undefined;
  const grade = unit ? getGradeById(unit.gradeId) : undefined;
  const subject = getSubject(subjectId);

  if (!topic || !subject || !grade || grade.subjectId !== subject.id) notFound();

  return (
    <div className="space-y-8">
      <nav aria-label="Breadcrumb" className="text-sm font-medium text-muted">
        <Link href={`/study/${subject.id}`} className="underline-offset-4 hover:underline">
          {subject.name}
        </Link>
        <span aria-hidden> / </span>
        <span>{unit?.title}</span>
      </nav>

      <header className="space-y-3">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">{topic.title}</h1>
        <p className="text-pretty leading-7 text-muted">{topic.description}</p>
      </header>

      <TopicTabs
        tabs={[
          {
            id: "notes",
            label: "Notes",
            content: (
              <div className="space-y-8">
                <section aria-labelledby="objectives-heading" className="mx-auto max-w-3xl space-y-3 rounded-xl border border-border bg-surface p-5">
                  <h2 id="objectives-heading" className="text-lg font-semibold text-foreground">
                    Learning objectives
                  </h2>
                  <ul className="list-disc space-y-2 pl-5 leading-7 text-foreground">
                    {topic.learningObjectives.map((objective) => (
                      <li key={objective}>{objective}</li>
                    ))}
                  </ul>
                </section>
                <NoteRenderer sections={topic.notes.sections} />
              </div>
            ),
          },
          {
            id: "practice",
            label: "Practice",
            content: <TopicPractice topic={toPublicTopic(topic)} subjectId={subject.id} />,
          },
        ]}
      />
    </div>
  );
}
