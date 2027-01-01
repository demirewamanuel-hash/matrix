import {
  attemptActivityTime,
  type GradedAnswer,
} from "@/lib/gamification/learning-activity";
import { isoToLocalDayKey, localDayKey } from "@/lib/gamification/time";
import type { QuizAttempt } from "@/types/attempt";

export type DailyGoalTargets = {
  questions: number;
  topics: number;
};

export const DAILY_GOAL_LIMITS = {
  questions: { min: 1, max: 100 },
  topics: { min: 1, max: 10 },
} as const;

export const DEFAULT_DAILY_GOAL_TARGETS: DailyGoalTargets = {
  questions: 10,
  topics: 1,
};

export type GoalProgress = {
  completed: number;
  target: number;
  percent: number;
  met: boolean;
};

export type DailyGoalSummary = {
  questions: GoalProgress;
  topics: GoalProgress;
  allMet: boolean;
};

function toGoalProgress(completed: number, target: number): GoalProgress {
  const safeCompleted = Math.max(0, completed);
  const percent =
    target > 0 ? Math.min(100, Math.round((safeCompleted / target) * 100)) : 0;

  return {
    completed: safeCompleted,
    target,
    percent,
    met: safeCompleted >= target,
  };
}

export function summarizeDailyGoals(
  attempts: readonly QuizAttempt[],
  gradedAnswers: readonly GradedAnswer[],
  now: Date = new Date(),
  targets: DailyGoalTargets = DEFAULT_DAILY_GOAL_TARGETS,
): DailyGoalSummary {
  const todayKey = localDayKey(now);

  const questionsToday = gradedAnswers.filter(
    (answer) => isoToLocalDayKey(answer.at) === todayKey,
  ).length;

  const completedTopicsToday = new Set(
    attempts
      .filter(
        (attempt) =>
          attempt.mode === "study" &&
          attempt.status === "completed" &&
          isoToLocalDayKey(attemptActivityTime(attempt)) === todayKey,
      )
      .map((attempt) => attempt.contentId),
  );

  const questions = toGoalProgress(questionsToday, targets.questions);
  const topics = toGoalProgress(completedTopicsToday.size, targets.topics);

  return { questions, topics, allMet: questions.met && topics.met };
}
