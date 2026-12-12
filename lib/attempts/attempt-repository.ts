import { quizAttemptSchema } from "@/lib/validation/schemas";
import type { QuizAttempt } from "@/types/attempt";

/*
 * Prototype storage. A database adapter can implement the same functions later
 * without changing the quiz engine or pages. The key is versioned so a future
 * schema change can migrate or ignore older data.
 */
const STORAGE_KEY = "matric-prep:attempts:v1";

export class AttemptStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AttemptStorageError";
  }
}

function readRawRecords(): unknown[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.warn("[v0] Stored attempts could not be read and were ignored");
    return [];
  }
}

export function loadAttempts(): QuizAttempt[] {
  const attempts: QuizAttempt[] = [];
  for (const record of readRawRecords()) {
    const result = quizAttemptSchema.safeParse(record);
    if (result.success) {
      attempts.push(result.data);
    } else {
      console.warn("[v0] Skipped a stored attempt that failed validation");
    }
  }
  return attempts;
}

export function saveAttempts(attempts: QuizAttempt[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    throw new AttemptStorageError("Your progress could not be saved. Check that browser storage is available.");
  }
}

export function upsertAttempt(attempt: QuizAttempt): QuizAttempt[] {
  const attempts = loadAttempts();
  const index = attempts.findIndex((item) => item.id === attempt.id);
  const next =
    index === -1
      ? [attempt, ...attempts]
      : attempts.map((item, itemIndex) => (itemIndex === index ? attempt : item));
  saveAttempts(next);
  return next;
}

export function clearAttempts(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    throw new AttemptStorageError("Local progress could not be cleared. Check that browser storage is available.");
  }
}
