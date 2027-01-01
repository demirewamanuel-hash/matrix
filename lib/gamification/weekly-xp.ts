import type { QuestionAnsweredEvent } from "@/lib/gamification/activity-log";
import {
  collectExamCompletions,
  collectGradedAnswers,
  collectTopicCompletions,
} from "@/lib/gamification/learning-activity";
import {
  WEEKDAY_LONG,
  WEEKDAY_SHORT,
  addLocalDays,
  localDayKey,
  localWeekStart,
  startOfLocalDay,
} from "@/lib/gamification/time";
import { calculateXpByDay } from "@/lib/gamification/xp";
import type { QuizAttempt } from "@/types/attempt";

export type WeeklyXpDay = {
  dayKey: string;
  label: string;
  fullLabel: string;
  date: Date;
  xp: number;
  isToday: boolean;
  isFuture: boolean;
};

export type WeeklyXpSummary = {
  days: WeeklyXpDay[];
  totalXp: number;
  maxDayXp: number;
  activeDays: number;
  bestDay: WeeklyXpDay | null;
};

export function summarizeWeeklyXp(
  attempts: readonly QuizAttempt[],
  events: readonly QuestionAnsweredEvent[],
  now: Date = new Date(),
): WeeklyXpSummary {
  const gradedAnswers = collectGradedAnswers(attempts, events);
  const topicCompletions = collectTopicCompletions(attempts);
  const examCompletions = collectExamCompletions(attempts);
  const xpByDay = calculateXpByDay(
    topicCompletions,
    examCompletions,
    gradedAnswers,
  );

  const today = startOfLocalDay(now);
  const todayKey = localDayKey(today);
  const weekStart = localWeekStart(today);

  const days: WeeklyXpDay[] = Array.from({ length: 7 }, (_, index) => {
    const date = addLocalDays(weekStart, index);
    const dayKey = localDayKey(date);

    return {
      dayKey,
      label: WEEKDAY_SHORT[index],
      fullLabel: WEEKDAY_LONG[index],
      date,
      xp: xpByDay.get(dayKey) ?? 0,
      isToday: dayKey === todayKey,
      isFuture: dayKey > todayKey,
    };
  });

  const totalXp = days.reduce((sum, day) => sum + day.xp, 0);
  const maxDayXp = days.reduce((max, day) => Math.max(max, day.xp), 0);
  const activeDays = days.filter((day) => day.xp > 0).length;
  const bestDay =
    days
      .filter((day) => day.xp > 0)
      .sort((a, b) => b.xp - a.xp)[0] ?? null;

  return { days, totalXp, maxDayXp, activeDays, bestDay };
}
