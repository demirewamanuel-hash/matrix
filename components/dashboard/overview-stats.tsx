import { cn } from "@/lib/utils/cn";
import type { DashboardSummary } from "@/lib/gamification/dashboard-summary";

const CELL_BORDERS = [
  "",
  "border-l border-border",
  "border-t border-border sm:border-t-0 sm:border-l",
  "border-t border-l border-border sm:border-t-0",
];

type OverviewStatsProps = {
  stats: DashboardSummary["stats"];
};

export function OverviewStats({ stats }: OverviewStatsProps) {
  const items = [
    {
      label: "Topics completed",
      value: `${stats.topicsCompleted}/${stats.totalTopics}`,
    },
    { label: "Overall progress", value: `${stats.overallPercent}%` },
    {
      label: "Questions answered",
      value: stats.questionsAnswered.toLocaleString("en-GB"),
    },
    {
      label: "Accuracy",
      value: stats.questionsAnswered > 0 ? `${stats.accuracy}%` : "—",
    },
  ];

  return (
    <section
      aria-label="Learning overview"
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <dl className="grid grid-cols-2 sm:grid-cols-4">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={cn("min-w-0 px-5 py-4", CELL_BORDERS[index])}
          >
            <dt className="text-xs font-medium text-muted">{item.label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-foreground">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
