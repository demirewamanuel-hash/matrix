import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteRenderer } from "@/components/notes/note-renderer";
import { TopicCourseNav } from "@/components/study/topic-course-nav";
import { TopicLearningActions } from "@/components/study/topic-learning-actions";
import { TopicPractice } from "@/components/study/topic-practice";
import { TopicTabs } from "@/components/study/topic-tabs";
import {
  getExamsForUnit,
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
import { TopicExam } from "@/components/study/topic-exam";
import { RichText } from "@/components/math/rich-text";

type TopicPageProps = {
  params: Promise<{ subjectId: string; topicId: string }>;
};

export function generateStaticParams() {
  return getSubjects().flatMap((subject) =>
    getGradesForSubject(subject.id).flatMap((grade) =>
      getUnitsForGrade(grade.id).flatMap((unit) =>
        getTopicsForUnit(unit.id).map((topic) => ({
          subjectId: subject.id,
          topicId: topic.id,
        })),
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

  if (!topic || !subject || !grade || grade.subjectId !== subject.id)
    notFound();

  const courseUnits = getUnitsForGrade(grade.id).map((gradeUnit) => ({
    id: gradeUnit.id,
    order: gradeUnit.order,
    title: gradeUnit.title,
    topics: getTopicsForUnit(gradeUnit.id).map((gradeTopic) => ({
      id: gradeTopic.id,
      title: gradeTopic.title,
    })),
  }));
  const topicSequence = courseUnits.flatMap((courseUnit) => courseUnit.topics);
  const currentIndex = topicSequence.findIndex(
    (courseTopic) => courseTopic.id === topic.id,
  );
  const previousTopic =
    currentIndex > 0 ? topicSequence[currentIndex - 1] : undefined;
  const nextTopic =
    currentIndex >= 0 && currentIndex < topicSequence.length - 1
      ? topicSequence[currentIndex + 1]
      : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
      <aside className="order-last lg:sticky lg:top-6 lg:order-first">
        <TopicCourseNav
          subjectId={subject.id}
          subjectName={subject.name}
          gradeTitle={grade.title}
          units={courseUnits}
          currentTopicId={topic.id}
        />
      </aside>

      <div className="min-w-0 space-y-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-muted"
        >
          <Link
            href={`/study/${subject.id}`}
            className="underline-offset-4 hover:underline"
          >
            {subject.name}
          </Link>
          <span aria-hidden>/</span>
          <span>{grade.title}</span>
          <span aria-hidden>/</span>
          <span>{unit?.title}</span>
        </nav>

        <header className="space-y-3">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">
            <RichText text={topic.title} />
          </h1>
          <p className="text-pretty leading-7 text-muted">
            <RichText text={topic.description} />
          </p>
        </header>

        <TopicTabs
          tabs={[
            {
              id: "notes",
              label: "Notes",
              content: (
                <div className="space-y-8">
                  <section
                    aria-labelledby="objectives-heading"
                    className="mx-auto max-w-3xl space-y-3 rounded-xl border border-border bg-surface p-5"
                  >
                    <h2
                      id="objectives-heading"
                      className="text-lg font-semibold text-foreground"
                    >
                      Learning objectives
                    </h2>
                    <ul className="list-disc space-y-2 pl-5 leading-7 text-foreground">
                      {topic.learningObjectives.map((objective) => (
                        <li key={objective}>
                          <RichText text={objective} />
                        </li>
                      ))}
                    </ul>
                  </section>
                  <NoteRenderer sections={topic.notes.sections} figure={topic.figure} />
                </div>
              ),
            },
            {
              id: "practice",
              label: "Practice",
              content: (
                <TopicPractice
                  topic={toPublicTopic(topic)}
                  subjectId={subject.id}
                />
              ),
            },
            {
              id: "exam",
              label: "Exam",
              content: (
                <TopicExam unitId={topic.unitId} subjectId={subject.id} />
              ),
            },
          ]}
        />

        <TopicLearningActions
          subjectId={subject.id}
          previous={previousTopic}
          next={nextTopic}
        />
      </div>
    </div>
  );
}
