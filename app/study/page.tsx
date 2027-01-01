import Link from "next/link";
import { getSubjectSummaries } from "@/lib/content/registry";

export const metadata = { title: "Study and practice | matrix" };

export default function StudyIndexPage() {
  const summaries = getSubjectSummaries();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">Study and practice</h1>
        <p className="text-pretty text-muted">Choose a subject to read its notes and practise topic questions.</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {summaries.map(({ subject, gradeCount, topicCount }) => (
          <li key={subject.id}>
            <Link
              href={`/study/${subject.id}`}
              className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm transition-all hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg font-semibold text-primary">{subject.name}</span>
                <span className="ml-auto rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {topicCount} topics
                </span>
              </div>
              <span className="text-pretty text-sm leading-6 text-muted">{subject.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
