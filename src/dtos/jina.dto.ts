import { z } from "zod";

export const embeddingsSchema = z.object({
  query: z.string().min(1, "Query is required"),
  task: z.string().optional(),
});

export type EmbeddingsDto = z.infer<typeof embeddingsSchema>;
