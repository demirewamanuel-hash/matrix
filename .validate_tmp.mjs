import { z } from "zod";

const contentIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const nonEmptyText = z.string().trim().min(1);
const blockId = contentIdSchema;

const noteBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("heading"), id: blockId, level: z.union([z.literal(2), z.literal(3)]), content: nonEmptyText }),
  z.object({ type: z.literal("paragraph"), id: blockId, content: nonEmptyText }),
  z.object({ type: z.literal("definition"), id: blockId, title: nonEmptyText, content: nonEmptyText }),
  z.object({ type: z.literal("formula"), id: blockId, content: nonEmptyText }),
  z.object({ type: z.literal("example"), id: blockId, title: nonEmptyText, content: nonEmptyText }),
  z.object({ type: z.literal("list"), id: blockId, ordered: z.boolean(), items: z.array(nonEmptyText).min(1) }),
  z.object({ type: z.literal("table"), id: blockId, headers: z.array(nonEmptyText).min(1), rows: z.array(z.array(nonEmptyText)) }),
  z.object({ type: z.literal("image"), id: blockId, src: nonEmptyText, alt: nonEmptyText, caption: z.string().optional() }),
  z.object({ type: z.literal("callout"), id: blockId, title: nonEmptyText, content: nonEmptyText, variant: z.enum(["info","warning","important"]) }),
]);

const notesSchema = z.object({ sections: z.array(noteBlockSchema).min(1) });
const figureSchema = z.object({ src: z.string().regex(/^\/[^\s]+$/), alt: nonEmptyText, caption: nonEmptyText.optional() });

const optionSchema = z.object({ id: contentIdSchema, text: nonEmptyText, figure: figureSchema.optional() });

const questionSchema = z.object({
  id: contentIdSchema,
  type: z.literal("single_choice"),
  text: nonEmptyText,
  figure: figureSchema.optional(),
  solutionFigure: figureSchema.optional(),
  options: z.array(optionSchema).length(4),
  correctOptionId: contentIdSchema,
  explanation: nonEmptyText,
  difficulty: z.enum(["easy","medium","hard"]).optional(),
  marks: z.number().positive().optional(),
}).superRefine((question, ctx) => {
  const optionIds = new Set(question.options.map(o => o.id));
  if (optionIds.size !== question.options.length) {
    ctx.addIssue({ code: "custom", message: `Question ${question.id} has duplicate option IDs`, path: ["options"] });
  }
  if (!optionIds.has(question.correctOptionId)) {
    ctx.addIssue({ code: "custom", message: `Question ${question.id} has a correctOptionId that matches no option`, path: ["correctOptionId"] });
  }
});

const topicSchema = z.object({
  id: contentIdSchema,
  unitId: contentIdSchema,
  title: nonEmptyText,
  description: nonEmptyText,
  learningObjectives: z.array(nonEmptyText).min(1),
  notes: notesSchema,
  figure: figureSchema.optional(),
  questions: z.array(questionSchema).min(3),
});

let anyInvalid = false;
for (let i = 1; i <= 9; i++) {
  const id = `biology-g12-u2-t${i}`;
  const topic = (await import(`./data/topics/${id}.json`, { assert: { type: "json" } })).default;
  const result = topicSchema.safeParse(topic);
  if (!result.success) {
    anyInvalid = true;
    console.log(`=== ${id} INVALID ===`);
    console.log(JSON.stringify(result.error.issues, null, 2));
  } else {
    console.log(`${id}: OK`);
  }
}
if (!anyInvalid) console.log("\nAll 9 biology-g12-u2 topics are VALID against topicSchema.");
