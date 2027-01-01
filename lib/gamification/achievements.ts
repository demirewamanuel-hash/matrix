import type {
  GradedAnswer,
  PerfectCompletion,
  TopicCompletion,
} from "@/lib/gamification/learning-activity";
import type { StreakSummary } from "@/lib/gamification/streak";

export type AchievementId =
  | "first-topic"
  | "ten-questions"
  | "streak-5"
  | "ten-topics"
  | "hundred-questions"
  | "perfect-score";

type AchievementKind = "topics" | "questions" | "streak" | "perfect";

type AchievementDefinition = {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  unit: string;
  kind: AchievementKind;
};

const ACHIEVEMENT_DEFINITIONS: readonly AchievementDefinition[] = [
  {
    id: "first-topic",
    title: "First Topic Completed",
    description: "Finish a practice quiz for any topic.",
    target: 1,
    unit: "topic",
    kind: "topics",
  },
  {
    id: "ten-questions",
    title: "10 Questions Answered",
    description: "Check your understanding with ten graded questions.",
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
    description: "Score 100% on a completed practice quiz or exam.",
    target: 1,
    unit: "perfect score",
    kind: "perfect",
  },
];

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
