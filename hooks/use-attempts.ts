"use client";

import useSWR, { mutate } from "swr";
import { loadAttempts, upsertAttempt } from "@/lib/attempts/attempt-repository";
import type { QuizAttempt } from "@/types/attempt";

export const ATTEMPTS_KEY = "matric-prep:attempts";

export function useAttempts() {
  return useSWR(ATTEMPTS_KEY, loadAttempts, { revalidateOnFocus: false });
}

export function useAttempt(attemptId: string) {
  const { data, error } = useAttempts();
  return {
    attempt: data?.find((item) => item.id === attemptId) ?? null,
    isLoading: data === undefined && error === undefined,
    hasError: error !== undefined,
  };
}

export async function persistAttempt(attempt: QuizAttempt): Promise<void> {
  const next = upsertAttempt(attempt);
  await mutate(ATTEMPTS_KEY, next, { revalidate: false });
}
