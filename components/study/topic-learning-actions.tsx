import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";

import { RichText } from "@/components/math/rich-text";

type AdjacentTopic = {
  id: string;
  title: string;
};

type TopicLearningActionsProps = {
  subjectId: string;
  previous?: AdjacentTopic;
  next?: AdjacentTopic;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const linkClassName =
  "group flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/50 hover:bg-background sm:p-5";

export function TopicLearningActions({
  subjectId,
  previous,
  next,
}: TopicLearningActionsProps) {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Topic navigation"
      className="space-y-4 border-t border-border pt-6"
    >
      {/* Navigation heading */}
      <div className="flex items-center gap-2">
        <BookOpen aria-hidden="true" className="size-4 text-muted" />

        <h2 className="text-sm font-semibold text-foreground">
          Continue learning
        </h2>
      </div>

      {/* Previous and next */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Previous topic */}
        {previous ? (
          <Link
            href={`/study/${subjectId}/topic/${previous.id}`}
            className={`${linkClassName} ${focusRing}`}
          >
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <ArrowLeft
                aria-hidden="true"
                className="size-4 transition-transform group-hover:-translate-x-1"
              />
              Previous topic
            </div>

            <div className="space-y-2">
              <p className="line-clamp-2 text-sm font-semibold leading-6 text-foreground">
                <RichText text={previous.title} />
              </p>

              <span className="text-xs text-muted">Go back</span>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" aria-hidden="true" />
        )}

        {/* Next topic */}
        {next ? (
          <Link
            href={`/study/${subjectId}/topic/${next.id}`}
            className={`${linkClassName} border-primary/30 sm:items-end sm:text-right ${focusRing}`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-primary sm:flex-row-reverse">
              Next topic
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </div>

            <div className="space-y-2 sm:text-right">
              <p className="line-clamp-2 text-sm font-semibold leading-6 text-foreground">
                <RichText text={next.title} />
              </p>

              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                Continue learning
                <ArrowRight aria-hidden="true" className="size-3" />
              </span>
            </div>
          </Link>
        ) : (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 sm:items-end sm:p-5">
            <span className="text-xs font-medium text-muted">
              Course progression
            </span>

            <p className="text-sm font-semibold text-foreground sm:text-right">
              You have reached the last topic in this course.
            </p>
          </div>
        )}
      </div>
    </nav>
  );
}
