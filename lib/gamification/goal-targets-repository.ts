import { z } from "zod";

import {
  DAILY_GOAL_LIMITS,
  DEFAULT_DAILY_GOAL_TARGETS,
  type DailyGoalTargets,
} from "@/lib/gamification/daily-goals";

/*
 * Mirrors the activity repository: one versioned localStorage key, validated
 * on read so older or damaged records fall back to the default targets.
 */
const STORAGE_KEY = "matric-prep:goal-targets:v1";

const goalTargetsSchema = z.object({
  questions: z
    .number()
    .int()
    .min(DAILY_GOAL_LIMITS.questions.min)
    .max(DAILY_GOAL_LIMITS.questions.max),
  topics: z
    .number()
    .int()
    .min(DAILY_GOAL_LIMITS.topics.min)
    .max(DAILY_GOAL_LIMITS.topics.max),
});

export class GoalTargetsStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoalTargetsStorageError";
  }
}

export function loadGoalTargets(): DailyGoalTargets {
  if (typeof window === "undefined") return DEFAULT_DAILY_GOAL_TARGETS;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DAILY_GOAL_TARGETS;

    const parsed = goalTargetsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_DAILY_GOAL_TARGETS;
  } catch {
    return DEFAULT_DAILY_GOAL_TARGETS;
  }
}

export function saveGoalTargets(targets: DailyGoalTargets): DailyGoalTargets {
  const parsed = goalTargetsSchema.safeParse(targets);
  if (!parsed.success) {
    throw new GoalTargetsStorageError("Those daily goal targets are not valid.");
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
  } catch {
    throw new GoalTargetsStorageError(
      "Your daily goals could not be saved. Check that browser storage is available.",
    );
  }

  return parsed.data;
}
