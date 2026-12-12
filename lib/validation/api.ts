import { z } from "zod";
import { contentIdSchema } from "@/lib/validation/schemas";

const dateString = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Expected a valid date");

export const gradeRequestSchema = z.object({
  contentId: contentIdSchema,
  mode: z.enum(["study", "exam"]),
  questionOrder: z
    .array(
      z.object({
        questionId: contentIdSchema,
        optionIds: z.array(contentIdSchema).length(4),
      }),
    )
    .min(1),
  answers: z.record(z.string(), z.string().nullable()),
  startedAt: dateString,
  submittedAt: dateString,
});

export const practiceCheckRequestSchema = z.object({
  topicId: contentIdSchema,
  questionId: contentIdSchema,
  selectedOptionId: contentIdSchema,
});

export type GradeRequest = z.infer<typeof gradeRequestSchema>;
export type PracticeCheckRequest = z.infer<typeof practiceCheckRequestSchema>;
