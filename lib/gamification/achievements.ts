import type {
  GradedAnswer,
  PerfectCompletion,
  TopicCompletion,
} from "@/lib/gamification/learning-activity";
import {
  ACHIEVEMENT_DEFINITIONS,
  type AchievementDefinition,
  type AchievementId,
} from "@/lib/gamification/rules";
import type { StreakSummary } from "@/lib/gamification/streak";

export type { AchievementId };

export type AchievementProgress = {
  id: AchievementId;
  title: string;
  description: string;
  unit: string;
  current: number;
  target: number;
  earned: boolean;
  earnedAt: string | null;
};

export type AchievementContext = {
  topicCompletions: readonly TopicCompletion[];
  gradedAnswers: readonly GradedAnswer[];
  streak: StreakSummary;
  perfectCompletions: readonly PerfectCompletion[];
};

export function buildAchievements(
  context: AchievementContext,
): AchievementProgress[] {
  return ACHIEVEMENT_DEFINITIONS.map((definition) => {
    const { current, earnedAt } = evaluateAchievement(definition, context);
    const cappedCurrent = Math.min(current, definition.target);

    return {
      id: definition.id,
      title: definition.title,
      description: definition.description,
      unit: definition.unit,
      current: cappedCurrent,
      target: definition.target,
      earned: earnedAt !== null,
      earnedAt,
    };
  });
}

function evaluateAchievement(
  definition: AchievementDefinition,
  context: AchievementContext,
): { current: number; earnedAt: string | null } {
  switch (definition.kind) {
    case "topics": {
      const completed = context.topicCompletions;
      const reached = completed[definition.target - 1];
      return {
        current: completed.length,
        earnedAt: reached ? reached.completedAt : null,
      };
    }

    case "questions": {
      const answers = context.gradedAnswers;
      const reached = answers[definition.target - 1];
      return {
        current: answers.length,
        earnedAt: reached ? reached.at : null,
      };
    }

    case "streak": {
      const reachedRun = context.streak.runs.find(
        (run) => run.length >= definition.target,
      );
      return {
        current: context.streak.bestStreak,
        earnedAt: reachedRun ? reachedRun.endIso : null,
      };
    }

    case "perfect": {
      const first = context.perfectCompletions[0];
      return {
        current: context.perfectCompletions.length,
        earnedAt: first ? first.submittedAt : null,
      };
    }
  }
}
