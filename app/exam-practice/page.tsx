import Link from "next/link";
import { getSubjectSummaries } from "@/lib/content/registry";

export const metadata = { title: "Exam practice | matrix" };

export default function ExamPracticeIndexPage() {
  const summaries = getSubjectSummaries();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">Exam practice</h1>
        <p className="text-pretty text-muted">Timed examinations, marked automatically when you submit.</p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {summaries.map(({ subject, examCount }) => (
          <li key={subject.id}>
            <Link
              href={`/exam-practice/${subject.id}`}
              className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="text-lg font-semibold text-foreground">{subject.name}</span>
              <span className="mt-auto text-sm font-medium text-muted">
                {examCount} {examCount === 1 ? "examination" : "examinations"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
