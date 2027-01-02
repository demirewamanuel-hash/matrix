import { z } from "zod";

const nonEmptyText = z.string().trim().min(1);

export const contentIdSchema = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/, "IDs use lowercase letters, numbers, and hyphens");

export const gradeNumberSchema = z.union([
  z.literal(9),
  z.literal(10),
  z.literal(11),
  z.literal(12),
]);

export const subjectSchema = z.object({
  id: contentIdSchema,
  name: nonEmptyText,
  slug: contentIdSchema,
  description: nonEmptyText,
  grades: z.array(gradeNumberSchema).min(1),
});

export const gradeSchema = z.object({
  id: contentIdSchema,
  subjectId: contentIdSchema,
  gradeNumber: gradeNumberSchema,
  title: nonEmptyText,
  unitIds: z.array(contentIdSchema).min(1),
});

export const unitSchema = z.object({
  id: contentIdSchema,
  gradeId: contentIdSchema,
  title: nonEmptyText,
  description: nonEmptyText,
  topicIds: z.array(contentIdSchema).min(1),
  order: z.number().int().positive(),
});

export const catalogSchema = z.object({
  subjects: z.array(subjectSchema).min(1),
  grades: z.array(gradeSchema).min(1),
  units: z.array(unitSchema).min(1),
});

export type Figure = z.infer<typeof figureSchema>;

export const figureSchema = z.object({
  src: z.string().regex(/^\/[^\s]+$/, "Figure paths are local and start with /"),
  alt: nonEmptyText,
  caption: nonEmptyText.optional(),
});

const blockId = contentIdSchema;

export const noteBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("heading"),
    id: blockId,
    level: z.union([z.literal(2), z.literal(3)]),
    content: nonEmptyText,
  }),
  z.object({
    type: z.literal("paragraph"),
    id: blockId,
    content: nonEmptyText,
    figure: figureSchema.optional(),
  }),
  z.object({
    type: z.literal("definition"),
    id: blockId,
    title: nonEmptyText,
    content: nonEmptyText,
  }),
  z.object({ type: z.literal("formula"), id: blockId, content: nonEmptyText }),
  z.object({
    type: z.literal("example"),
    id: blockId,
    title: nonEmptyText,
    content: nonEmptyText,
  }),
  z.object({
    type: z.literal("list"),
    id: blockId,
    ordered: z.boolean(),
    items: z.array(nonEmptyText).min(1),
  }),
  z.object({
    type: z.literal("table"),
    id: blockId,
    headers: z.array(nonEmptyText).min(1),
    rows: z.array(z.array(nonEmptyText)),
  }),
  z.object({
    type: z.literal("figure"),
    id: blockId,
    figure: figureSchema,
  }),
  z.object({
    type: z.literal("image"),
    id: blockId,
    src: nonEmptyText,
    alt: nonEmptyText,
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("callout"),
    id: blockId,
    title: nonEmptyText,
    content: nonEmptyText,
    variant: z.enum(["info", "warning", "important"]),
  }),
]);

export const notesSchema = z.object({
  sections: z.array(noteBlockSchema).min(1),
});

export const optionSchema = z.object({
  id: contentIdSchema,
  text: nonEmptyText,
  figure: figureSchema.optional(),
});

export const questionSchema = z
  .object({
    id: contentIdSchema,
    type: z.literal("single_choice"),
    text: nonEmptyText,
    figure: figureSchema.optional(),
    solutionFigure: figureSchema.optional(),
    options: z.array(optionSchema).length(4),
    correctOptionId: contentIdSchema,
    explanation: nonEmptyText,
    difficulty: z.enum(["easy", "medium", "hard"]).optional(),
    marks: z.number().positive().optional(),
  })
  .superRefine((question, ctx) => {
    const optionIds = new Set(question.options.map((option) => option.id));
    if (optionIds.size !== question.options.length) {
      ctx.addIssue({
        code: "custom",
        message: `Question ${question.id} has duplicate option IDs`,
        path: ["options"],
      });
    }
    if (!optionIds.has(question.correctOptionId)) {
      ctx.addIssue({
        code: "custom",
        message: `Question ${question.id} has a correctOptionId that matches no option`,
        path: ["correctOptionId"],
      });
    }
  });

export const topicSchema = z.object({
  id: contentIdSchema,
  unitId: contentIdSchema,
  title: nonEmptyText,
  description: nonEmptyText,
  learningObjectives: z.array(nonEmptyText).min(1),
  notes: notesSchema,
  figure: figureSchema.optional(),
  questions: z.array(questionSchema).min(3),
});

export const examSettingsSchema = z.object({
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
});

export const examSchema = z
  .object({
    id: contentIdSchema,
    subjectId: contentIdSchema,
    unitId: contentIdSchema.nullable(),
    title: nonEmptyText,
    description: nonEmptyText,
    year: z.number().int().min(1900).max(2100).nullable(),
    sourceType: z.enum(["demo", "verified_previous_exam", "textbook", "exam_paper"]),
    sourceLabel: nonEmptyText,
    durationMinutes: z.number().int().positive(),
    instructions: z.array(nonEmptyText).min(1),
    settings: examSettingsSchema,
    questions: z.array(questionSchema).min(1),
  })
  .superRefine((exam, ctx) => {
    if (exam.sourceType === "demo" && exam.year !== null) {
      ctx.addIssue({
        code: "custom",
        message: "Demonstration examinations must not carry an official year",
        path: ["year"],
      });
    }
    if (exam.sourceType === "verified_previous_exam" && exam.year === null) {
      ctx.addIssue({
        code: "custom",
        message: "Verified previous examinations must declare their year",
        path: ["year"],
      });
    }
  });

export const feedbackSchema = z.object({
  selectedOptionId: contentIdSchema,
  correctOptionId: contentIdSchema,
  isCorrect: z.boolean(),
  explanation: nonEmptyText,
});

export const reviewItemSchema = z.object({
  questionId: contentIdSchema,
  position: z.number().int().positive(),
  text: nonEmptyText,
  figure: figureSchema.optional(),
  solutionFigure: figureSchema.optional(),
  options: z.array(
    z.object({
      id: contentIdSchema,
      label: z.string().length(1),
      text: nonEmptyText,
    }),
  ),
  selectedOptionId: contentIdSchema.nullable(),
  correctOptionId: contentIdSchema,
  isCorrect: z.boolean().nullable(),
  earnedMarks: z.number().min(0),
  totalMarks: z.number().positive(),
  explanation: nonEmptyText,
});

export const attemptResultSchema = z.object({
  totalQuestions: z.number().int().min(0),
  correctCount: z.number().int().min(0),
  incorrectCount: z.number().int().min(0),
  unansweredCount: z.number().int().min(0),
  earnedMarks: z.number().min(0),
  totalMarks: z.number().min(0),
  percentage: z.number().min(0).max(100),
  timeTakenSeconds: z.number().int().min(0).nullable(),
  review: z.array(reviewItemSchema),
});

export const quizAttemptSchema = z.object({
  id: z.string().min(1).max(120),
  mode: z.enum(["study", "exam"]),
  contentId: contentIdSchema,
  contentTitle: nonEmptyText,
  subjectId: contentIdSchema,
  status: z.enum(["in_progress", "completed"]),
  rulesVersion: z.number().int().min(1).optional(),
  questionOrder: z
    .array(
      z.object({
        questionId: contentIdSchema,
        optionIds: z.array(contentIdSchema).length(4),
      }),
    )
    .min(1),
  answers: z.record(z.string(), z.string().nullable()),
  feedback: z.record(z.string(), feedbackSchema),
  markedQuestions: z.array(z.string()),
  visitedQuestions: z.array(z.string()),
  currentQuestionIndex: z.number().int().min(0),
  settings: examSettingsSchema,
  durationMinutes: z.number().int().positive().nullable(),
  startedAt: z.string(),
  deadlineAt: z.string().nullable(),
  submittedAt: z.string().nullable(),
  result: attemptResultSchema.nullable(),
});
