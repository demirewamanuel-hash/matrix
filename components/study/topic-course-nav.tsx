import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { RichText } from "@/components/math/rich-text";

type CourseTopic = { id: string; title: string };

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

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function TopicCourseNav({ subjectId, subjectName, gradeTitle, units, currentTopicId }: TopicCourseNavProps) {
  return (
    <nav aria-label="Course navigation" className="space-y-4 rounded-xl border border-border bg-surface p-4">
      <div className="space-y-1 px-2">
        <p className="text-sm text-muted"><RichText text={subjectName} /></p>
        <p className="font-semibold text-foreground"><RichText text={gradeTitle} /></p>
      </div>

      <div className="space-y-2">
        {units.map((unit) => {
          const containsCurrentTopic = unit.topics.some((topic) => topic.id === currentTopicId);
          return (
            <details key={unit.id} open={containsCurrentTopic} className="group">
              <summary
                className={cn(
                  "flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm font-semibold text-foreground hover:bg-background",
                  focusRing,
                )}
              >
                <span>
                  Unit {unit.order}: <RichText text={unit.title} />
                </span>
                <ChevronDown aria-hidden className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>

              <ol className="mt-1 space-y-1">
                {unit.topics.map((topic) => {
                  const isCurrent = topic.id === currentTopicId;
                  return (
                    <li key={topic.id}>
                      <Link
                        href={`/study/${subjectId}/topic/${topic.id}`}
                        aria-current={isCurrent ? "page" : undefined}
                        className={cn(
                          "block rounded-lg px-3 py-2 text-sm leading-5 transition-colors",
                          focusRing,
                          isCurrent
                            ? "bg-primary/10 font-semibold text-primary"
                            : "text-muted hover:bg-background hover:text-foreground",
                        )}
                      >
                        <RichText text={topic.title} />
                        {isCurrent ? <span className="sr-only"> (current topic)</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </details>
          );
        })}
      </div>
    </nav>
  );
}
