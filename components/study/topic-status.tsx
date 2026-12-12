"use client";

import { useAttempts } from "@/hooks/use-attempts";
import { cn } from "@/lib/utils/cn";

type TopicStatusProps = {
  topicId: string;
};

export function TopicStatus({ topicId }: TopicStatusProps) {
  const { data: attempts } = useAttempts();

  if (!attempts) {
    return <span className="text-sm text-muted">Checking progress...</span>;
  }

  const studyAttempts = attempts.filter((attempt) => attempt.mode === "study" && attempt.contentId === topicId);
  const completed = studyAttempts.filter((attempt) => attempt.status === "completed");
  const bestScore = completed.reduce<number | null>((best, attempt) => {
    const score = attempt.result?.percentage ?? null;
    if (score === null) return best;
    return best === null ? score : Math.max(best, score);
  }, null);

  const label =
    completed.length > 0
      ? `Completed${bestScore !== null ? ` · best ${bestScore}%` : ""}`
      : studyAttempts.length > 0
        ? "In progress"
        : "Not started";

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
        completed.length > 0 ? "bg-success-soft text-success" : studyAttempts.length > 0 ? "bg-warning-soft text-warning" : "bg-background text-muted",
      )}
    >
      {label}
    </span>
  );
}
