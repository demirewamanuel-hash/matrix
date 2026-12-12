import type { z } from "zod";
import type { topicSchema } from "@/lib/validation/schemas";
import type { PublicQuestion } from "@/types/question";

export type Topic = z.infer<typeof topicSchema>;

export type PublicTopic = Omit<Topic, "questions"> & {
  questions: PublicQuestion[];
};
