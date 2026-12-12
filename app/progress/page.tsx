import { ProgressOverview } from "@/components/progress/progress-overview";
import { getSubjects, getSubjectSummaries, getTopicCountsBySubject, getTotalTopicCount } from "@/lib/content/registry";

export const metadata = { title: "My progress | matrix" };

export default function ProgressPage() {
  const totals = {
    totalTopics: getTotalTopicCount(),
    topicsBySubject: getTopicCountsBySubject(),
    subjectIds: getSubjects().map((subject) => subject.id),
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground">My progress</h1>
        <p className="text-pretty text-muted">Topics completed, accuracy, and recent study on this device.</p>
      </header>
      <ProgressOverview totals={totals} subjects={getSubjectSummaries()} />
    </div>
  );
}
