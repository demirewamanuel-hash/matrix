import Link from "next/link";
import { ProgressOverview } from "@/components/progress/progress-overview";
import {
  getSubjects,
  getSubjectSummaries,
  getTopicCountsBySubject,
  getTotalTopicCount,
} from "@/lib/content/registry";
import { buttonClasses } from "@/components/ui/button";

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
          <p className="text-sm font-medium text-primary-foreground/80">
            Grades 9 to 12 exam prep
          </p>

          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Build your Matric results, one topic at a time
          </h1>

          <p className="text-pretty text-primary-foreground/80">
            Notes, practice questions, and timed exams for mathematics, biology,
            chemistry, physics, and English.
          </p>
        </div>

        <div className="flex w-full flex-col flex-wrap gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/study"
            className={buttonClasses(
              "primary",
              "bg-white text-slate-900 border border-white hover:bg-slate-100 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200",
            )}
          >
            Start studying
          </Link>

          <Link
            href="/exam-practice"
            className={buttonClasses(
              "secondary",
              "bg-slate-900 text-white border border-slate-900 hover:bg-slate-800 dark:bg-transparent dark:text-white dark:border-white/40 dark:hover:bg-white/10",
            )}
          >
            Take an exam
          </Link>
        </div>
      </header>

      <ProgressOverview totals={totals} subjects={getSubjectSummaries()} />
    </div>
  );
}
