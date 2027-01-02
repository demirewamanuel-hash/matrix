import type { GradedAnswer } from "@/lib/gamification/learning-activity";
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
 * A study day is a local calendar day with at least one question graded:
 * a checked practice answer, or an answer included in a submitted attempt.
 * Selecting options without checking them, opening notes, and submitting
 * with no answers do not count.
 */
export function collectStudyDayKeys(
  gradedAnswers: readonly GradedAnswer[],
): Set<string> {
  const dayKeys = new Set<string>();

  for (const answer of gradedAnswers) {
    const key = isoToLocalDayKey(answer.at);
    if (key) dayKeys.add(key);
  }

  return dayKeys;
}

export function summarizeStreak(
  gradedAnswers: readonly GradedAnswer[],
  now: Date = new Date(),
): StreakSummary {
  const today = startOfLocalDay(now);
  const todayKey = localDayKey(today);

  const activeDayKeys = new Set(
    [...collectStudyDayKeys(gradedAnswers)].filter((key) => key <= todayKey),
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
