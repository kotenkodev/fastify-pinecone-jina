import { z } from "zod";

export const extractTextSchema = z
  .object({
    file: z.string().meta({ format: "binary" }),
  })
  .nullable()
  .optional();

export type ExtractTextDto = z.infer<typeof extractTextSchema>;
