import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { RichText } from "@/components/math/rich-text";

type AdjacentTopic = { id: string; title: string };

type TopicLearningActionsProps = {
  subjectId: string;
  previous?: AdjacentTopic;
  next?: AdjacentTopic;
};

const linkClassName =
  "flex flex-col gap-1 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function TopicLearningActions({ subjectId, previous, next }: TopicLearningActionsProps) {
  if (!previous && !next) return null;

  return (
    <nav aria-label="Topic navigation" className="grid gap-3 border-t border-border pt-8 sm:grid-cols-2">
      {previous ? (
        <Link href={`/study/${subjectId}/topic/${previous.id}`} className={linkClassName}>
          <span className="flex items-center gap-2 text-sm text-muted">
            <ArrowLeft aria-hidden className="size-4" />
            Previous topic
          </span>
          <span className="font-semibold text-foreground">
            <RichText text={previous.title} />
          </span>
        </Link>
      ) : (
        <span aria-hidden className="hidden sm:block" />
      )}

      {next ? (
        <Link href={`/study/${subjectId}/topic/${next.id}`} className={`${linkClassName} sm:items-end sm:text-right`}>
          <span className="flex items-center gap-2 text-sm text-muted sm:flex-row-reverse">
            <ArrowRight aria-hidden className="size-4" />
            Next topic
          </span>
          <span className="font-semibold text-foreground">
            <RichText text={next.title} />
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
