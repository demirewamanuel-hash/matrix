import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookOpen, ChevronRight, Target } from "lucide-react";

import { NoteRenderer } from "@/components/notes/note-renderer";
import { TopicCourseNav } from "@/components/study/topic-course-nav";
import { TopicLearningActions } from "@/components/study/topic-learning-actions";
import { TopicPractice } from "@/components/study/topic-practice";
import { TopicTabs } from "@/components/study/topic-tabs";
import { TopicExam } from "@/components/study/topic-exam";
import { RichText } from "@/components/math/rich-text";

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
  params: Promise<{
    subjectId: string;
    topicId: string;
  }>;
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

  return {
    title: topic ? `${topic.title} | matrix` : "Topic | matrix",
  };
}

// Loading fallback
function TopicPageSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <aside className="hidden space-y-3 lg:block">
        <div className="h-5 w-32 animate-pulse rounded bg-surface-secondary" />
        <div className="h-10 animate-pulse rounded-lg bg-surface-secondary" />
        <div className="h-10 animate-pulse rounded-lg bg-surface-secondary" />
        <div className="h-10 animate-pulse rounded-lg bg-surface-secondary" />
      </aside>

      <main className="min-w-0 space-y-7">
        <div className="h-5 w-64 animate-pulse rounded bg-surface-secondary" />

        <header className="space-y-4 border-b border-border pb-6">
          <div className="h-4 w-40 animate-pulse rounded bg-surface-secondary" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-surface-secondary" />
          <div className="h-4 w-full animate-pulse rounded bg-surface-secondary" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-surface-secondary" />
        </header>

        <div className="h-12 w-full animate-pulse rounded-lg bg-surface-secondary" />

        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-xl bg-surface-secondary" />
          <div className="h-48 animate-pulse rounded-xl bg-surface-secondary" />
        </div>
      </main>
    </div>
  );
}

// Async content component
async function TopicPageContent({ params }: TopicPageProps) {
  const { subjectId, topicId } = await params;

  // Retrieve and validate topic and subject
  const topic = getTopic(topicId);
  const subject = getSubject(subjectId);

  if (!topic || !subject) {
    notFound();
  }

  // Retrieve and validate unit
  const unit = getUnit(topic.unitId);

  if (!unit) {
    notFound();
  }

  // Retrieve and validate grade
  const grade = getGradeById(unit.gradeId);

  if (!grade || grade.subjectId !== subject.id) {
    notFound();
  }

  // Build course navigation
  const courseUnits = getUnitsForGrade(grade.id).map((gradeUnit) => ({
    id: gradeUnit.id,
    order: gradeUnit.order,
    title: gradeUnit.title,
    topics: getTopicsForUnit(gradeUnit.id).map((gradeTopic) => ({
      id: gradeTopic.id,
      title: gradeTopic.title,
    })),
  }));

  // Determine topic sequence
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

  const currentTopicNumber = currentIndex >= 0 ? currentIndex + 1 : undefined;

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      {/* Course navigation */}
      <aside
        aria-label="Course navigation"
        className="order-last min-w-0 lg:sticky lg:top-6 lg:order-first"
      >
        <TopicCourseNav
          subjectId={subject.id}
          subjectName={subject.name}
          gradeTitle={grade.title}
          units={courseUnits}
          currentTopicId={topic.id}
        />
      </aside>

      {/* Main learning content */}
      <main id="main-content" className="min-w-0 space-y-7">
        {/* Breadcrumb navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted"
        >
          <Link
            href="/study"
            className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Study
          </Link>

          <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />

          <Link
            href={`/study/${subject.id}`}
            className="transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RichText text={subject.name} />
          </Link>

          <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />

          <span>{grade.title}</span>

          <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />

          <span className="max-w-48 truncate text-foreground">
            <RichText text={unit.title} />
          </span>
        </nav>

        {/* Topic header */}
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <BookOpen aria-hidden="true" className="size-4" />

            <span>Unit {unit.order}</span>

            <span aria-hidden="true">·</span>

            <span>{grade.title}</span>

            {currentTopicNumber !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Topic {currentTopicNumber} of {topicSequence.length}
                </span>
              </>
            )}
          </div>

          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <RichText text={topic.title} />
          </h1>

          <p className="max-w-3xl text-pretty text-sm leading-7 text-muted sm:text-base">
            <RichText text={topic.description} />
          </p>
        </header>

        {/* Learning tabs */}
        <section aria-label="Topic learning materials">
          <TopicTabs
            tabs={[
              {
                id: "notes",
                label: "Notes",
                content: (
                  <div className="space-y-7">
                    {/* Learning objectives */}
                    {topic.learningObjectives.length > 0 && (
                      <section
                        aria-labelledby="objectives-heading"
                        className="rounded-xl border border-border bg-surface p-4 sm:p-5"
                      >
                        <div className="mb-4 flex items-center gap-2">
                          <Target
                            aria-hidden="true"
                            className="size-5 shrink-0 text-muted"
                          />

                          <h2
                            id="objectives-heading"
                            className="text-base font-semibold text-foreground"
                          >
                            Learning objectives
                          </h2>
                        </div>

                        <ul className="space-y-3">
                          {topic.learningObjectives.map((objective, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-3 text-sm leading-7 text-foreground"
                            >
                              <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border border-border text-xs text-muted">
                                {index + 1}
                              </span>

                              <span className="min-w-0">
                                <RichText text={objective} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {/* Study notes */}
                    <section aria-label="Study notes" className="min-w-0">
                      <NoteRenderer
                        sections={topic.notes.sections}
                        figure={topic.figure}
                      />
                    </section>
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
        </section>

        {/* Previous and next topic navigation */}
        <section
          aria-label="Course progression"
          className="border-t border-border pt-5"
        >
          <TopicLearningActions
            subjectId={subject.id}
            previous={previousTopic}
            next={nextTopic}
          />
        </section>
      </main>
    </div>
  );
}

// Route entry point
export default function TopicPage({ params }: TopicPageProps) {
  return (
    <Suspense fallback={<TopicPageSkeleton />}>
      <TopicPageContent params={params} />
    </Suspense>
  );
}
