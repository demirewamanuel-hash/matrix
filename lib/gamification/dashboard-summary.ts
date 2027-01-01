import type { QuestionAnsweredEvent } from "@/lib/gamification/activity-log";
import {
  buildAchievements,
  type AchievementProgress,
} from "@/lib/gamification/achievements";
import {
  summarizeDailyGoals,
  type DailyGoalSummary,
  type DailyGoalTargets,
} from "@/lib/gamification/daily-goals";
import {
  attemptActivityTime,
  collectExamCompletions,
  collectGradedAnswers,
  collectPerfectCompletions,
  collectTopicCompletions,
  type ExamCompletion,
  type GradedAnswer,
  type TopicCompletion,
} from "@/lib/gamification/learning-activity";
import { summarizeStreak, type StreakSummary } from "@/lib/gamification/streak";
import {
  summarizeWeeklyXp,
  type WeeklyXpSummary,
} from "@/lib/gamification/weekly-xp";
import {
  calculateXpBreakdown,
  summarizeLevel,
  type LevelSummary,
  type XpBreakdown,
} from "@/lib/gamification/xp";
import type { QuizAttempt } from "@/types/attempt";

export type DashboardTotals = {
  totalTopics: number;
  topicsBySubject: Record<string, number>;
  subjectIds: string[];
};

export type DashboardSubject = {
  subject: { id: string; name: string };
  topicCount: number;
};

export type SubjectProgressItem = {
  subjectId: string;
  name: string;
  completedTopics: number;
  totalTopics: number;
  percent: number;
};

export type ContinueSession = {
  attemptId: string;
  mode: QuizAttempt["mode"];
  title: string;
  subjectId: string;
  status: QuizAttempt["status"];
  answeredCount: number;
  totalQuestions: number;
  percent: number;
  href: string;
  actionLabel: string;
};

export type RecentActivityKind = "topic" | "exam" | "questions" | "achievement";

export type RecentActivityItem = {
  id: string;
  kind: RecentActivityKind;
  title: string;
  description: string;
  at: string;
  href?: string;
};

export type DashboardSummary = {
  stats: {
    topicsCompleted: number;
    totalTopics: number;
    overallPercent: number;
    questionsAnswered: number;
    correctAnswers: number;
    accuracy: number;
  };
  xp: XpBreakdown;
  level: LevelSummary;
  streak: StreakSummary;
  dailyGoals: DailyGoalSummary;
  weeklyXp: WeeklyXpSummary;
  achievements: AchievementProgress[];
  earnedAchievementCount: number;
  continueSession: ContinueSession | null;
  subjects: SubjectProgressItem[];
  recentActivity: RecentActivityItem[];
};

type BuildSummaryInput = {
  attempts: readonly QuizAttempt[];
  events: readonly QuestionAnsweredEvent[];
  totals: DashboardTotals;
  subjects: readonly DashboardSubject[];
  now?: Date;
  goalTargets?: DailyGoalTargets;
};

function percentage(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

function buildContinueSession(
  attempts: readonly QuizAttempt[],
): ContinueSession | null {
  if (attempts.length === 0) return null;

  const inProgress = [...attempts]
    .filter((attempt) => attempt.status === "in_progress")
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0];

  const lastStudied = [...attempts].sort(
    (a, b) =>
      Date.parse(attemptActivityTime(b)) - Date.parse(attemptActivityTime(a)),
  )[0];

  const attempt = inProgress ?? lastStudied;
  if (!attempt) return null;

  const totalQuestions = attempt.questionOrder.length;
  const answeredCount = attempt.questionOrder.filter(
    (entry) => attempt.answers[entry.questionId] != null,
  ).length;
  const isInProgress = attempt.status === "in_progress";

  const percent =
    !isInProgress && attempt.result
      ? Math.round(attempt.result.percentage)
      : percentage(answeredCount, totalQuestions);

  const href = isInProgress
    ? attempt.mode === "exam"
      ? `/exam/${attempt.id}`
      : `/study/${attempt.subjectId}/topic/${attempt.contentId}`
    : `/results/${attempt.id}`;

  const actionLabel = isInProgress
    ? attempt.mode === "exam"
      ? "Continue exam"
      : "Continue studying"
    : "Review results";

  return {
    attemptId: attempt.id,
    mode: attempt.mode,
    title: attempt.contentTitle,
    subjectId: attempt.subjectId,
    status: attempt.status,
    answeredCount,
    totalQuestions,
    percent,
    href,
    actionLabel,
  };
}

function buildRecentActivity({
  attempts,
  gradedAnswers,
  topicCompletions,
  examCompletions,
  achievements,
}: {
  attempts: readonly QuizAttempt[];
  gradedAnswers: readonly GradedAnswer[];
  topicCompletions: readonly TopicCompletion[];
  examCompletions: readonly ExamCompletion[];
  achievements: readonly AchievementProgress[];
}): RecentActivityItem[] {
  const items: RecentActivityItem[] = [];

  for (const topic of topicCompletions) {
    items.push({
      id: `topic:${topic.contentId}`,
      kind: "topic",
      title: topic.title,
      description: "Topic completed",
      at: topic.completedAt,
      href: `/study/${topic.subjectId}/topic/${topic.contentId}`,
    });
  }

  for (const exam of examCompletions) {
    items.push({
      id: `exam:${exam.attemptId}`,
      kind: "exam",
      title: exam.title,
      description: `Exam completed · ${Math.round(exam.percentage)}%`,
      at: exam.completedAt,
      href: `/results/${exam.attemptId}`,
    });
  }

  const attemptById = new Map(attempts.map((attempt) => [attempt.id, attempt]));
  const questionGroups = new Map<
    string,
    { count: number; correct: number; latestAt: string }
  >();

  for (const answer of gradedAnswers) {
    const group = questionGroups.get(answer.attemptId);
    if (!group) {
      questionGroups.set(answer.attemptId, {
        count: 1,
        correct: answer.correct ? 1 : 0,
        latestAt: answer.at,
      });
      continue;
    }

    group.count += 1;
    if (answer.correct) group.correct += 1;
    if (Date.parse(answer.at) > Date.parse(group.latestAt)) {
      group.latestAt = answer.at;
    }
  }

  for (const [attemptId, group] of questionGroups) {
    const attempt = attemptById.get(attemptId);
    if (!attempt) continue;

    items.push({
      id: `questions:${attemptId}`,
      kind: "questions",
      title: attempt.contentTitle,
      description: `Answered ${group.count} ${
        group.count === 1 ? "question" : "questions"
      } · ${percentage(group.correct, group.count)}% correct`,
      at: group.latestAt,
      href:
        attempt.mode === "exam"
          ? `/results/${attempt.id}`
          : `/study/${attempt.subjectId}/topic/${attempt.contentId}`,
    });
  }

  for (const achievement of achievements) {
    if (!achievement.earned || !achievement.earnedAt) continue;

    items.push({
      id: `achievement:${achievement.id}`,
      kind: "achievement",
      title: achievement.title,
      description: "Achievement unlocked",
      at: achievement.earnedAt,
    });
  }

  return items
    .filter((item) => !Number.isNaN(Date.parse(item.at)))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 7);
}

export function buildDashboardSummary({
  attempts,
  events,
  totals,
  subjects,
  now = new Date(),
  goalTargets,
}: BuildSummaryInput): DashboardSummary {
  const gradedAnswers = collectGradedAnswers(attempts, events);
  const topicCompletions = collectTopicCompletions(attempts);
  const examCompletions = collectExamCompletions(attempts);
  const perfectCompletions = collectPerfectCompletions(attempts);

  const xp = calculateXpBreakdown(
    topicCompletions,
    examCompletions,
    gradedAnswers,
  );
  const level = summarizeLevel(xp.total);
  const streak = summarizeStreak(attempts, gradedAnswers, now);
  const dailyGoals = summarizeDailyGoals(
    attempts,
    gradedAnswers,
    now,
    goalTargets,
  );
  const weeklyXp = summarizeWeeklyXp(attempts, events, now);
  const achievements = buildAchievements({
    topicCompletions,
    gradedAnswers,
    streak,
    perfectCompletions,
  });

  const questionsAnswered = gradedAnswers.length;
  const correctAnswers = gradedAnswers.filter((answer) => answer.correct).length;
  const topicsCompleted = topicCompletions.length;

  const completedBySubject = new Map<string, number>();
  for (const topic of topicCompletions) {
    completedBySubject.set(
      topic.subjectId,
      (completedBySubject.get(topic.subjectId) ?? 0) + 1,
    );
  }

  const subjectProgress: SubjectProgressItem[] = subjects
    .filter((entry) => entry.topicCount > 0)
    .map((entry) => {
      const completedTopics = completedBySubject.get(entry.subject.id) ?? 0;
      return {
        subjectId: entry.subject.id,
        name: entry.subject.name,
        completedTopics,
        totalTopics: entry.topicCount,
        percent: percentage(completedTopics, entry.topicCount),
      };
    });

  return {
    stats: {
      topicsCompleted,
      totalTopics: totals.totalTopics,
      overallPercent: percentage(topicsCompleted, totals.totalTopics),
      questionsAnswered,
      correctAnswers,
      accuracy: percentage(correctAnswers, questionsAnswered),
    },
    xp,
    level,
    streak,
    dailyGoals,
    weeklyXp,
    achievements,
    earnedAchievementCount: achievements.filter(
      (achievement) => achievement.earned,
    ).length,
    continueSession: buildContinueSession(attempts),
    subjects: subjectProgress,
    recentActivity: buildRecentActivity({
      attempts,
      gradedAnswers,
      topicCompletions,
      examCompletions,
      achievements,
    }),
  };
}
