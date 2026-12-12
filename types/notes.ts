import type { z } from "zod";
import type { noteBlockSchema, notesSchema } from "@/lib/validation/schemas";

export type NoteBlock = z.infer<typeof noteBlockSchema>;
export type Notes = z.infer<typeof notesSchema>;
