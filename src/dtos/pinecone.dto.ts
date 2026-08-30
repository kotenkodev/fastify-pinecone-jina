import { z } from "zod";

export const indexNameSchema = z.object({
  name: z.string().min(1, "Index name is required"),
});

export type IndexNameDto = z.infer<typeof indexNameSchema>;
