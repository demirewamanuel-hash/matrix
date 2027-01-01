import {
  dedupeQuestionActivity,
  questionActivityKey,
  questionAnsweredEventSchema,
  type QuestionAnsweredEvent,
} from "@/lib/gamification/activity-log";

/*
 * Prototype storage that mirrors the attempt repository: one versioned
 * localStorage key, validated on read so older or damaged records are ignored.
 */
const STORAGE_KEY = "matric-prep:activity:v1";

export class ActivityStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActivityStorageError";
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
    console.warn("[v0] Stored activity could not be read and was ignored");
    return [];
  }
}

export function loadActivityEvents(): QuestionAnsweredEvent[] {
  const events: QuestionAnsweredEvent[] = [];

  for (const record of readRawRecords()) {
    const result = questionAnsweredEventSchema.safeParse(record);
    if (result.success) {
      events.push(result.data);
    } else {
      console.warn("[v0] Skipped a stored activity record that failed validation");
    }
  }

  return dedupeQuestionActivity(events);
}

export function appendQuestionActivity(
  incoming: readonly QuestionAnsweredEvent[],
): QuestionAnsweredEvent[] {
  const existing = loadActivityEvents();

  if (incoming.length === 0) return existing;

  const knownKeys = new Set(
    existing.map((event) => questionActivityKey(event.attemptId, event.questionId)),
  );

  const additions: QuestionAnsweredEvent[] = [];
  for (const event of incoming) {
    const parsed = questionAnsweredEventSchema.safeParse(event);
    if (!parsed.success) continue;

    const key = questionActivityKey(parsed.data.attemptId, parsed.data.questionId);
    if (knownKeys.has(key)) continue;

    knownKeys.add(key);
    additions.push(parsed.data);
  }

  if (additions.length === 0) return existing;

  const next = [...existing, ...additions];

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    throw new ActivityStorageError(
      "Your activity could not be saved. Check that browser storage is available.",
    );
  }

  return next;
}

export function clearActivity(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    throw new ActivityStorageError(
      "Activity history could not be cleared. Check that browser storage is available.",
    );
  }
}
