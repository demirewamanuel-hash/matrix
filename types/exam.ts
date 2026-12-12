import type { z } from "zod";
import type { examSchema } from "@/lib/validation/schemas";
import type { PublicQuestion } from "@/types/question";

export type Exam = z.infer<typeof examSchema>;

export type PublicExam = Omit<Exam, "questions"> & {
  questions: PublicQuestion[];
};
