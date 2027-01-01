import { DashboardView } from "@/components/dashboard/dashboard-view";
import {
  getSubjects,
  getSubjectSummaries,
  getTopicCountsBySubject,
  getTotalTopicCount,
} from "@/lib/content/registry";

export const metadata = { title: "Dashboard | Matrix Prep" };

export default function DashboardPage() {
  const totals = {
    totalTopics: getTotalTopicCount(),
    topicsBySubject: getTopicCountsBySubject(),
    subjectIds: getSubjects().map((subject) => subject.id),
  };

  return (
    <DashboardView totals={totals} subjects={getSubjectSummaries()} />
  );
}
