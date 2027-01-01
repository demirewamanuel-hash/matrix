import {
  attemptActivityTime,
  type GradedAnswer,
} from "@/lib/gamification/learning-activity";
import {
  WEEKDAY_LONG,
  WEEKDAY_SHORT,
  addLocalDays,
  isNextLocalDay,
  isoToLocalDayKey,
  localDayKey,
  localWeekStart,
  parseLocalDayKey,
  startOfLocalDay,
} from "@/lib/gamification/time";
import type { QuizAttempt } from "@/types/attempt";

export type StreakRun = {
  length: number;
  endDayKey: string;
  endIso: string;
};

export type WeekdayActivity = {
  dayKey: string;
  label: string;
  fullLabel: string;
  date: Date;
  isActive: boolean;
  isToday: boolean;
  isFuture: boolean;
};

export type StreakSummary = {
  currentStreak: number;
  bestStreak: number;
  studiedToday: boolean;
  week: WeekdayActivity[];
  runs: StreakRun[];
};

/*
 * A study day is any local calendar day with real learning activity:
 * a graded answer, a completed attempt, or a practice attempt with answers.
 */
export function collectStudyDayKeys(
  attempts: readonly QuizAttempt[],
  gradedAnswers: readonly GradedAnswer[],
): Set<string> {
  const dayKeys = new Set<string>();

  for (const answer of gradedAnswers) {
    const key = isoToLocalDayKey(answer.at);
    if (key) dayKeys.add(key);
  }

  for (const attempt of attempts) {
    if (attempt.status === "completed") {
      const key = isoToLocalDayKey(attemptActivityTime(attempt));
      if (key) dayKeys.add(key);
      continue;
    }

    const hasAnsweredQuestion = Object.values(attempt.answers).some(
      (value) => value !== null,
    );
    if (!hasAnsweredQuestion) continue;

    const key = isoToLocalDayKey(attempt.startedAt);
    if (key) dayKeys.add(key);
  }

  return dayKeys;
}

export function summarizeStreak(
  attempts: readonly QuizAttempt[],
  gradedAnswers: readonly GradedAnswer[],
  now: Date = new Date(),
): StreakSummary {
  const today = startOfLocalDay(now);
  const todayKey = localDayKey(today);

  const activeDayKeys = new Set(
    [...collectStudyDayKeys(attempts, gradedAnswers)].filter(
      (key) => key <= todayKey,
    ),
  );

  const studiedToday = activeDayKeys.has(todayKey);

  let currentStreak = 0;
  let cursor = studiedToday ? today : addLocalDays(today, -1);
  while (activeDayKeys.has(localDayKey(cursor))) {
    currentStreak += 1;
    cursor = addLocalDays(cursor, -1);
  }

  const sortedKeys = [...activeDayKeys].sort();
  const runs: StreakRun[] = [];
  let previous: Date | null = null;
  let runLength = 0;

  for (const key of sortedKeys) {
    const date = parseLocalDayKey(key);
    if (!date) continue;

    runLength = previous && isNextLocalDay(previous, date) ? runLength + 1 : 1;

    if (runs.length > 0 && previous && isNextLocalDay(previous, date)) {
      const lastRun = runs[runs.length - 1];
      lastRun.length = runLength;
      lastRun.endDayKey = key;
      lastRun.endIso = date.toISOString();
    } else {
      runs.push({ length: runLength, endDayKey: key, endIso: date.toISOString() });
    }

    previous = date;
  }

  const bestStreak = runs.reduce((best, run) => Math.max(best, run.length), 0);

  const weekStart = localWeekStart(today);
  const week: WeekdayActivity[] = Array.from({ length: 7 }, (_, index) => {
    const date = addLocalDays(weekStart, index);
    const dayKey = localDayKey(date);

    return {
      dayKey,
      label: WEEKDAY_SHORT[index],
      fullLabel: WEEKDAY_LONG[index],
      date,
      isActive: activeDayKeys.has(dayKey),
      isToday: dayKey === todayKey,
      isFuture: dayKey > todayKey,
    };
  });

  return { currentStreak, bestStreak, studiedToday, week, runs };
}
