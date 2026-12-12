import type { z } from "zod";
import type {
  attemptResultSchema,
  feedbackSchema,
  quizAttemptSchema,
  reviewItemSchema,
} from "@/lib/validation/schemas";

export type QuizAttempt = z.infer<typeof quizAttemptSchema>;
export type AttemptResult = z.infer<typeof attemptResultSchema>;
export type ReviewItem = z.infer<typeof reviewItemSchema>;
export type AnswerFeedback = z.infer<typeof feedbackSchema>;
export type QuestionOrderEntry = QuizAttempt["questionOrder"][number];
export type ExamSettings = QuizAttempt["settings"];
