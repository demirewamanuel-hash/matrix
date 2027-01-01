"use client";

import useSWR, { mutate } from "swr";

import type { DailyGoalTargets } from "@/lib/gamification/daily-goals";
import {
  loadGoalTargets,
  saveGoalTargets,
} from "@/lib/gamification/goal-targets-repository";

export const GOAL_TARGETS_KEY = "matric-prep:goal-targets";

export function useGoalTargets() {
  return useSWR(GOAL_TARGETS_KEY, loadGoalTargets, { revalidateOnFocus: false });
}

export async function persistGoalTargets(
  targets: DailyGoalTargets,
): Promise<void> {
  const saved = saveGoalTargets(targets);
  await mutate(GOAL_TARGETS_KEY, saved, { revalidate: false });
}
