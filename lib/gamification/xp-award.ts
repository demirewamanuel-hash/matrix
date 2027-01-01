import { loadAttempts } from "@/lib/attempts/attempt-repository";
import type { QuestionAnsweredEvent } from "@/lib/gamification/activity-log";
import { loadActivityEvents } from "@/lib/gamification/activity-repository";
import {
  collectExamCompletions,
  collectGradedAnswers,
  collectTopicCompletions,
} from "@/lib/gamification/learning-activity";
import {
  calculateXpBreakdown,
  summarizeLevel,
  type LevelSummary,
  type XpBreakdown,
} from "@/lib/gamification/xp";
import type { QuizAttempt } from "@/types/attempt";

export type XpSnapshot = {
  breakdown: XpBreakdown;
  level: LevelSummary;
};

export type XpAwardLine = {
  kind: "questions" | "topics" | "exams";
  label: string;
  amount: number;
};

export type XpAwardNotice = {
  id: string;
  title: string;
  context: string;
  amount: number;
  lines: XpAwardLine[];
  totalAfter: number;
  level: LevelSummary;
  leveledUp: boolean;
};

const XP_AWARDED_EVENT = "matrix:xp-awarded";

let noticeSequence = 0;

function nextNoticeId(): string {
  noticeSequence += 1;
  return `xp-${Date.now()}-${noticeSequence}`;
}

export function summarizeXp(
  attempts: readonly QuizAttempt[],
  events: readonly QuestionAnsweredEvent[],
): XpSnapshot {
  const gradedAnswers = collectGradedAnswers(attempts, events);
  const topicCompletions = collectTopicCompletions(attempts);
  const examCompletions = collectExamCompletions(attempts);
  const breakdown = calculateXpBreakdown(
    topicCompletions,
    examCompletions,
    gradedAnswers,
  );

  return { breakdown, level: summarizeLevel(breakdown.total) };
}

export function readCurrentXpSnapshot(): XpSnapshot {
  return summarizeXp(loadAttempts(), loadActivityEvents());
}

export function createXpAwardNotice(
  before: XpSnapshot,
  after: XpSnapshot,
  details: { title: string; context: string },
): XpAwardNotice | null {
  const amount = after.breakdown.total - before.breakdown.total;
  if (amount <= 0) return null;

  const candidates: XpAwardLine[] = [
    {
      kind: "questions",
      label: "Graded questions",
      amount: after.breakdown.questions - before.breakdown.questions,
    },
    {
      kind: "topics",
      label: "Topic completed",
      amount: after.breakdown.topics - before.breakdown.topics,
    },
    {
      kind: "exams",
      label: "Exam completed",
      amount: after.breakdown.exams - before.breakdown.exams,
    },
  ];

  return {
    id: nextNoticeId(),
    title: details.title,
    context: details.context,
    amount,
    lines: candidates.filter((line) => line.amount > 0),
    totalAfter: after.breakdown.total,
    level: after.level,
    leveledUp: after.level.level > before.level.level,
  };
}

export function announceXpAward(notice: XpAwardNotice): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent<XpAwardNotice>(XP_AWARDED_EVENT, { detail: notice }),
  );
}

export function subscribeToXpAwards(
  handler: (notice: XpAwardNotice) => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const listener = (event: Event) => {
    handler((event as CustomEvent<XpAwardNotice>).detail);
  };

  window.addEventListener(XP_AWARDED_EVENT, listener);

  return () => window.removeEventListener(XP_AWARDED_EVENT, listener);
}
