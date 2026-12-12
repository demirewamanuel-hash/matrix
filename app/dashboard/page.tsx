import Link from "next/link";
import { ProgressOverview } from "@/components/progress/progress-overview";
import { getSubjects, getSubjectSummaries, getTopicCountsBySubject, getTotalTopicCount } from "@/lib/content/registry";

export const metadata = { title: "Dashboard | matrix" };

export default function DashboardPage() {
  const totals = {
    totalTopics: getTotalTopicCount(),
    topicsBySubject: getTopicCountsBySubject(),
    subjectIds: getSubjects().map((subject) => subject.id),
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8">
        <div className="max-w-xl space-y-3">
          <p className="text-sm font-medium text-primary-foreground/80">Grades 9 to 12 exam prep</p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Build your Matric results, one topic at a time
          </h1>
          <p className="text-pretty text-primary-foreground/80">
            Notes, practice questions, and timed exams for mathematics, biology, chemistry, physics, and English.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/study"
            className="inline-flex items-center rounded-lg bg-surface px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Start studying
          </Link>
          <Link
            href="/exam-practice"
            className="inline-flex items-center rounded-lg border border-primary-foreground/40 px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Take an exam
          </Link>
        </div>
      </header>
      <ProgressOverview totals={totals} subjects={getSubjectSummaries()} />
    </div>
  );
}
