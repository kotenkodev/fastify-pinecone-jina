import { z } from "zod";

export const ingestPdfSchema = z
  .object({
    file: z.string().meta({ format: "binary" }),
    indexName: z.string().min(1, "Index name cannot be empty").optional(),
  })
  .nullable()
  .optional();

export type IngestPdfDto = z.infer<typeof ingestPdfSchema>;

export const queryPdfSchema = z.object({
  question: z.string().min(1, "Question cannot be empty"),
  filename: z.string().min(1, "Filename (namespace) cannot be empty"),
  topK: z.number().int().min(1).max(100).optional().default(5),
  indexName: z.string().min(1, "Index name cannot be empty").optional(),
});

export type QueryPdfDto = z.infer<typeof queryPdfSchema>;

export const askQuestionSchema = z.object({
  question: z.string().min(1, "Question cannot be empty"),
  filename: z.string().min(1, "Filename (namespace) cannot be empty"),
  topK: z.number().int().min(1).max(100).optional().default(5),
  indexName: z.string().min(1, "Index name cannot be empty").optional(),
});

export type AskQuestionDto = z.infer<typeof askQuestionSchema>;
