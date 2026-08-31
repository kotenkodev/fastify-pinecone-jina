import { z } from "zod";

export const ingestPdfSchema = z
  .object({
    file: z.string().meta({ format: "binary" }),
    indexName: z.string().min(1, "Index name cannot be empty").optional(),
  })
  .nullable()
  .optional();

export type IngestPdfDto = z.infer<typeof ingestPdfSchema>;
