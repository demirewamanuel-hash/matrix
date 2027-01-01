import { z } from "zod";

export const contentIdSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/, "IDs use lowercase letters, numbers, and hyphens");

/*
 * Timestamped record of a graded question. Attempts already store answers and
 * feedback, but not when each question was checked, so this log supplies the
 * date needed for daily goals and study streaks.
 */
export const questionAnsweredEventSchema = z.object({
  type: z.literal("question-answered"),
  attemptId: z.string().min(1).max(120),
  questionId: contentIdSchema,
  subjectId: contentIdSchema,
  contentId: contentIdSchema,
  mode: z.enum(["study", "exam"]),
  correct: z.boolean(),
  answeredAt: z.string().min(1),
});

export type QuestionAnsweredEvent = z.infer<typeof questionAnsweredEventSchema>;

export type QuestionAnsweredInput = Omit<
  QuestionAnsweredEvent,
  "type" | "answeredAt"
> & {
  answeredAt?: string;
};

export function questionActivityKey(attemptId: string, questionId: string): string {
  return `${attemptId}:${questionId}`;
}

export function dedupeQuestionActivity(
  events: readonly QuestionAnsweredEvent[],
): QuestionAnsweredEvent[] {
  const seen = new Set<string>();
  const unique: QuestionAnsweredEvent[] = [];

  for (const event of events) {
    const key = questionActivityKey(event.attemptId, event.questionId);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(event);
  }

  return unique;
}

export function toQuestionAnsweredEvent(
  input: QuestionAnsweredInput,
  now: Date = new Date(),
): QuestionAnsweredEvent {
  return {
    type: "question-answered",
    attemptId: input.attemptId,
    questionId: input.questionId,
    subjectId: input.subjectId,
    contentId: input.contentId,
    mode: input.mode,
    correct: input.correct,
    answeredAt: input.answeredAt ?? now.toISOString(),
  };
}
