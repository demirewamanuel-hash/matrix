import type { z } from "zod";
import type { gradeSchema, subjectSchema, unitSchema } from "@/lib/validation/schemas";

export type Subject = z.infer<typeof subjectSchema>;
export type Grade = z.infer<typeof gradeSchema>;
export type Unit = z.infer<typeof unitSchema>;
export type GradeNumber = Grade["gradeNumber"];
