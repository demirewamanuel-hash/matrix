import Link from "next/link";
import { ArrowRight, Layers3 } from "lucide-react";

import { Meter } from "@/components/dashboard/meter";
import type { SubjectProgressItem } from "@/lib/gamification/dashboard-summary";

type SubjectProgressCardProps = {
  subjects: SubjectProgressItem[];
};

export function SubjectProgressCard({ subjects }: SubjectProgressCardProps) {
  return (
    <section aria-labelledby="subjects-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="subjects-heading"
          className="flex items-center gap-2 text-lg font-semibold text-foreground"
        >
          <Layers3 aria-hidden="true" className="size-5 text-muted" />
          Subject progress
        </h2>

        <Link
          href="/study"
          className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          All subjects
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {subjects.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-sm text-muted">
          No subjects with topics are available yet.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <li key={subject.subjectId}>
              <Link
                href={`/study/${subject.subjectId}`}
                aria-label={`Study ${subject.name}: ${subject.completedTopics} of ${subject.totalTopics} topics completed, ${subject.percent}%`}
                className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex items-center justify-between gap-3">
                  <h3 className="truncate font-semibold text-foreground">
                    {subject.name}
                  </h3>

                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none"
                  />
                </span>

                <span className="mt-auto block space-y-2">
                  <span className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted">
                      {subject.completedTopics} of {subject.totalTopics} topics
                    </span>

                    <span className="font-semibold tabular-nums text-primary">
                      {subject.percent}%
                    </span>
                  </span>

                  <Meter
                    value={subject.percent}
                    label={`${subject.name} progress`}
                    valueText={`${subject.percent}% of topics completed`}
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
