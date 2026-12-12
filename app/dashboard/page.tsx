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
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-pretty text-muted">Your study and examination progress across every subject.</p>
      </header>
      <ProgressOverview totals={totals} subjects={getSubjectSummaries()} />
    </div>
  );
}
