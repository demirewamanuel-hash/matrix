import type { QuizAttempt } from "@/types/attempt";

/*
 * Single source of truth for gamification rules. XP, goals, streaks,
 * achievements, completion badges and the rules page all read from here so
 * the numbers and conditions cannot drift apart.
 */
export const GAMIFICATION_RULES_VERSION = 2;

export const XP_RULES = {
  topicCompleted: 50,
  examCompleted: 40,
  firstCorrectAnswer: 10,
  firstIncorrectAnswer: 3,
  repeatCorrectAnswer: 3,
  repeatIncorrectAnswer: 1,
} as const;

export const DAILY_GOAL_LIMITS = {
  questions: { min: 1, max: 100 },
  topics: { min: 1, max: 10 },
} as const;

export const DEFAULT_DAILY_GOAL_TARGETS = {
  questions: 10,
  topics: 1,
} as const;

export const LEVEL_TITLES = [
  "Beginner",
  "Learner",
  "Practitioner",
  "Achiever",
  "Scholar",
  "Strategist",
  "Specialist",
  "Master",
  "Expert",
  "Grandmaster",
] as const;

/* Level 1 starts at 0 XP and each level costs 100 XP more than the previous. */
export function xpThresholdForLevel(level: number): number {
  const index = Math.max(1, level) - 1;
  return (100 * index * (index + 1)) / 2;
}

export type AchievementId =
  | "first-topic"
  | "ten-questions"
  | "streak-5"
  | "ten-topics"
  | "hundred-questions"
  | "perfect-score";

export type AchievementKind = "topics" | "questions" | "streak" | "perfect";

export type AchievementDefinition = {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  unit: string;
  kind: AchievementKind;
};

export const ACHIEVEMENT_DEFINITIONS: readonly AchievementDefinition[] = [
  {
    id: "first-topic",
    title: "First Topic Completed",
    description: "Complete any topic practice quiz with every question answered.",
    target: 1,
    unit: "topic",
    kind: "topics",
  },
  {
    id: "ten-questions",
    title: "10 Questions Answered",
    description: "Have 10 questions graded. Each checked practice answer and submitted answer counts.",
    target: 10,
    unit: "questions",
    kind: "questions",
  },
  {
    id: "streak-5",
    title: "5-Day Study Streak",
    description: "Study on five consecutive days.",
    target: 5,
    unit: "days",
    kind: "streak",
  },
  {
    id: "ten-topics",
    title: "10 Topics Completed",
    description: "Complete practice for ten different topics.",
    target: 10,
    unit: "topics",
    kind: "topics",
  },
  {
    id: "hundred-questions",
    title: "100 Questions Answered",
    description: "Reach one hundred graded questions.",
    target: 100,
    unit: "questions",
    kind: "questions",
  },
  {
    id: "perfect-score",
    title: "Perfect Score",
    description: "Answer every question correctly on a completed practice quiz or exam.",
    target: 1,
    unit: "perfect score",
    kind: "perfect",
  },
];

export function isCurrentRulesAttempt(
  attempt: Pick<QuizAttempt, "rulesVersion">,
): boolean {
  return (attempt.rulesVersion ?? 1) >= GAMIFICATION_RULES_VERSION;
}

/*
 * A topic is completed when its practice quiz is submitted with every
 * question answered. Attempts completed before rule version 2 are
 * grandfathered so existing progress and XP are preserved.
 */
export function isTopicCompleted(
  attempt: Pick<QuizAttempt, "mode" | "status" | "result" | "rulesVersion">,
): boolean {
  if (attempt.mode !== "study" || attempt.status !== "completed") return false;

  const result = attempt.result;
  if (!result) return false;

  if (!isCurrentRulesAttempt(attempt)) return true;
  return result.unansweredCount === 0;
}

/*
 * An exam is completed when it is submitted with at least one question
 * answered. An empty timer-expired submission stays in history but does not
 * count as a completion. Legacy attempts are grandfathered.
 */
export function isExamCompleted(
  attempt: Pick<QuizAttempt, "mode" | "status" | "result" | "rulesVersion">,
): boolean {
  if (attempt.mode !== "exam" || attempt.status !== "completed") return false;

  const result = attempt.result;
  if (!result) return false;

  if (!isCurrentRulesAttempt(attempt)) return true;
  return result.totalQuestions > 0 && result.unansweredCount < result.totalQuestions;
}

/* Perfect score: every question answered and all of them correct. */
export function isPerfectAttempt(
  attempt: Pick<QuizAttempt, "status" | "result">,
): boolean {
  if (attempt.status !== "completed") return false;

  const result = attempt.result;
  if (!result) return false;

  return result.unansweredCount === 0 && result.percentage === 100;
}

/*
 * A study day is a local calendar day with at least one question graded:
 * a checked practice answer, or an answer included in a submitted attempt.
 * Selecting options without checking them, opening notes, and submitting
 * with no answers do not count.
 */
