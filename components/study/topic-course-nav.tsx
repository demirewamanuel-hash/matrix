"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, BookOpen, Check, ListTree } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { RichText } from "@/components/math/rich-text";

type CourseTopic = {
  id: string;
  title: string;
};

type CourseUnit = {
  id: string;
  order: number;
  title: string;
  topics: CourseTopic[];
};

type TopicCourseNavProps = {
  subjectId: string;
  subjectName: string;
  gradeTitle: string;
  units: CourseUnit[];
  currentTopicId: string;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function TopicCourseNav({
  subjectId,
  subjectName,
  gradeTitle,
  units,
  currentTopicId,
}: TopicCourseNavProps) {
  const currentUnitId = units.find((unit) =>
    unit.topics.some((topic) => topic.id === currentTopicId),
  )?.id;

  const [expandedUnits, setExpandedUnits] = useState<string[]>(
    currentUnitId ? [currentUnitId] : [],
  );

  const toggleUnit = (unitId: string) => {
    setExpandedUnits((previous) =>
      previous.includes(unitId)
        ? previous.filter((id) => id !== unitId)
        : [...previous, unitId],
    );
  };

  const totalTopics = units.reduce(
    (total, unit) => total + unit.topics.length,
    0,
  );

  const currentIndex = units
    .flatMap((unit) => unit.topics)
    .findIndex((topic) => topic.id === currentTopicId);

  return (
    <nav
      aria-label="Course navigation"
      className="flex max-h-[calc(100vh-3rem)] flex-col overflow-hidden rounded-xl border border-border bg-surface"
    >
      {/* Course information */}
      <div className="shrink-0 border-b border-border p-4">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-background">
            <BookOpen aria-hidden="true" className="size-4 text-muted" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              <RichText text={subjectName} />
            </p>

            <p className="text-xs text-muted">{gradeTitle}</p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <ListTree aria-hidden="true" className="size-3.5" />
            Course contents
          </span>

          <span>{totalTopics} topics</span>
        </div>

        {currentIndex >= 0 && totalTopics > 0 && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">Current position</span>
              <span className="font-medium tabular-nums text-foreground">
                {currentIndex + 1} / {totalTopics}
              </span>
            </div>

            <div
              className="h-1.5 overflow-hidden rounded-full bg-background"
              role="progressbar"
              aria-label="Position in course"
              aria-valuemin={1}
              aria-valuemax={totalTopics}
              aria-valuenow={currentIndex + 1}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{
                  width: `${((currentIndex + 1) / totalTopics) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Units and topics */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="space-y-1">
          {units.map((unit) => {
            const isCurrentUnit = unit.id === currentUnitId;
            const isExpanded = expandedUnits.includes(unit.id);

            return (
              <section key={unit.id}>
                {/* Unit header */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`course-unit-${unit.id}`}
                  onClick={() => toggleUnit(unit.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-background",
                    focusRing,
                    isCurrentUnit
                      ? "font-semibold text-foreground"
                      : "font-medium text-muted",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-md text-xs",
                        isCurrentUnit
                          ? "bg-primary/10 text-primary"
                          : "bg-background text-muted",
                      )}
                    >
                      {unit.order}
                    </span>

                    <span className="min-w-0">
                      <span className="block">Unit {unit.order}</span>

                      <span className="block truncate text-xs font-normal text-muted">
                        <RichText text={unit.title} />
                      </span>
                    </span>
                  </span>

                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0 text-muted transition-transform duration-200",
                      isExpanded && "rotate-180",
                    )}
                  />
                </button>

                {/* Topics */}
                {isExpanded && (
                  <div
                    id={`course-unit-${unit.id}`}
                    className="ml-3 mt-1 border-l border-border pl-3"
                  >
                    <ol className="space-y-1">
                      {unit.topics.map((topic, index) => {
                        const isCurrent = topic.id === currentTopicId;

                        return (
                          <li key={topic.id}>
                            <Link
                              href={`/study/${subjectId}/topic/${topic.id}`}
                              aria-current={isCurrent ? "page" : undefined}
                              className={cn(
                                "group/topic relative flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-sm leading-5 transition-colors",
                                focusRing,
                                isCurrent
                                  ? "bg-primary/10 font-semibold text-primary"
                                  : "text-muted hover:bg-background hover:text-foreground",
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px]",
                                  isCurrent
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-background text-muted",
                                )}
                              >
                                {isCurrent ? (
                                  <Check
                                    aria-hidden="true"
                                    className="size-3"
                                  />
                                ) : (
                                  index + 1
                                )}
                              </span>

                              <span className="min-w-0 flex-1">
                                <RichText text={topic.title} />
                              </span>

                              {isCurrent && (
                                <span className="sr-only">Current topic</span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
