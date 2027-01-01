"use client";

import useSWR, { mutate } from "swr";
import {
  appendQuestionActivity,
  loadActivityEvents,
} from "@/lib/gamification/activity-repository";
import {
  toQuestionAnsweredEvent,
  type QuestionAnsweredInput,
} from "@/lib/gamification/activity-log";

export const ACTIVITY_KEY = "matric-prep:activity";

export function useActivityEvents() {
  return useSWR(ACTIVITY_KEY, loadActivityEvents, { revalidateOnFocus: false });
}

export async function recordQuestionAnswers(
  inputs: readonly QuestionAnsweredInput[],
): Promise<void> {
  if (inputs.length === 0) return;

  const now = new Date();
  const events = inputs.map((input) => toQuestionAnsweredEvent(input, now));
  const next = appendQuestionActivity(events);

  await mutate(ACTIVITY_KEY, next, { revalidate: false });
}
