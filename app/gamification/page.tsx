import { RulesPageContent } from "@/components/gamification/rules-page-content";
import { PageHeader } from "@/components/ui/page-header";

export const metadata = {
  title: "How gamification works | Matrix Prep",
  description:
    "Exact rules for XP, levels, daily goals, study streaks, topic and exam completion, and achievements.",
};

export default function GamificationPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="How gamification works"
        description="What counts toward XP, goals, streaks and achievements — and what does not."
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "How it works" },
        ]}
      />

      <RulesPageContent />
    </div>
  );
}
