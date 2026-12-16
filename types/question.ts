import type { z } from "zod";
import type { figureSchema, optionSchema, questionSchema } from "@/lib/validation/schemas";

export type QuestionFigure = z.infer<typeof figureSchema>;
export type QuestionOption = z.infer<typeof optionSchema>;
export type Question = z.infer<typeof questionSchema>;

/** Question data that is safe to send to the browser: no answer key, no explanation. */
export type PublicQuestion = Pick<Question, "id" | "text" | "figure" | "solutionFigure" | "options">;
