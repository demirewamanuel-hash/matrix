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
      <ul className="grid gap-4 md:grid-cols-2">
        {summaries.map(({ subject, gradeCount, topicCount }) => (
          <li key={subject.id}>
            <Link
              href={`/study/${subject.id}`}
              className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="text-lg font-semibold text-foreground">{subject.name}</span>
              <span className="text-pretty text-sm leading-6 text-muted">{subject.description}</span>
              <span className="mt-auto text-sm font-medium text-muted">
                {gradeCount} grades · {topicCount} topics
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
