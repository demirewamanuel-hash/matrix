"use client";

import Link from "next/link";
import { useAttempts } from "@/hooks/use-attempts";
import { RuleHint } from "@/components/gamification/rule-hint";
import { isTopicCompleted, XP_RULES } from "@/lib/gamification/rules";
import { cn } from "@/lib/utils/cn";
import { Check, Clock3, Circle } from "lucide-react";

type TopicStatusProps = {
  topicId: string;
};

export function TopicStatus({ topicId }: TopicStatusProps) {
  const { data: attempts, error } = useAttempts();

  if (error) {
    return (
      <span className="text-xs text-muted" title="Progress could not be loaded">
        Progress unavailable
      </span>
    );
  }

  if (!attempts) {
    return (
      <span className="text-xs text-muted" role="status">
        Checking progress...
      </span>
    );
  }

  const studyAttempts = attempts.filter(
    (attempt) => attempt.mode === "study" && attempt.contentId === topicId,
  );

  const completedAttempts = studyAttempts.filter((attempt) =>
    isTopicCompleted(attempt),
  );

  const bestScore = completedAttempts.reduce<number | null>((best, attempt) => {
    const score = attempt.result?.percentage ?? null;

    if (score === null) return best;

    return best === null ? score : Math.max(best, score);
  }, null);

  const isCompleted = completedAttempts.length > 0;
  const isInProgress = studyAttempts.some(
    (attempt) => attempt.status === "in_progress",
  );

  const status = isCompleted
    ? {
        label: `Completed${bestScore !== null ? ` · Best ${bestScore}%` : ""}`,
        icon: Check,
        className: "bg-success-soft text-success",
        explanation:
          "Completed because a practice quiz was submitted with every question answered.",
      }
    : isInProgress
      ? {
          label: "In progress",
          icon: Clock3,
          className: "bg-warning-soft text-warning",
          explanation:
            "Answer every question in the practice quiz and submit it to complete this topic.",
        }
      : {
          label: "Not started",
          icon: Circle,
          className: "bg-background text-muted",
          explanation:
            "Complete the practice quiz by answering every question and submitting it.",
        };

  const StatusIcon = status.icon;

  return (
    <span className="inline-flex items-center gap-0.5">
      <span
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
          "whitespace-nowrap",
          status.className,
        )}
        aria-label={`Topic status: ${status.label}`}
      >
        <StatusIcon aria-hidden="true" className="size-3.5 shrink-0" />
        {status.label}
      </span>

      <RuleHint label="How topic completion works">
        <p>{status.explanation}</p>
        <p className="mt-2 text-muted">
          The first completion earns {XP_RULES.topicCompleted} XP.{" "}
          <Link
            href="/gamification"
            className="font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            How it works
          </Link>
        </p>
      </RuleHint>
    </span>
  );
}
