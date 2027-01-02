import {
  attemptActivityTime,
  type GradedAnswer,
} from "@/lib/gamification/learning-activity";
import {
  DAILY_GOAL_LIMITS,
  DEFAULT_DAILY_GOAL_TARGETS,
  isTopicCompleted,
} from "@/lib/gamification/rules";
import { isoToLocalDayKey, localDayKey } from "@/lib/gamification/time";
import type { QuizAttempt } from "@/types/attempt";

export { DAILY_GOAL_LIMITS, DEFAULT_DAILY_GOAL_TARGETS };

export type DailyGoalTargets = {
  questions: number;
  topics: number;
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

  /* Each distinct question counts once per local day, even if it is re-answered. */
  const questionsToday = new Set(
    gradedAnswers
      .filter((answer) => isoToLocalDayKey(answer.at) === todayKey)
      .map((answer) => `${answer.contentId}:${answer.questionId}`),
  ).size;

  const completedTopicsToday = new Set(
    attempts
      .filter(
        (attempt) =>
          isTopicCompleted(attempt) &&
          isoToLocalDayKey(attemptActivityTime(attempt)) === todayKey,
      )
      .map((attempt) => attempt.contentId),
  );

  const questions = toGoalProgress(questionsToday, targets.questions);
  const topics = toGoalProgress(completedTopicsToday.size, targets.topics);

  return { questions, topics, allMet: questions.met && topics.met };
}
