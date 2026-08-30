import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PINECONE_API_KEY: z
    .string()
    .min(1, "PINECONE_API_KEY environment variable is required"),
  PINECONE_INDEX: z
    .string()
    .min(1, "PINECONE_INDEX environment variable is required"),
  PINECONE_REGION: z
    .string()
    .min(1, "PINECONE_REGION environment variable is required"),
  JINA_API_KEY: z
    .string()
    .min(1, "JINA_API_KEY environment variable is required"),
  JINA_MODEL: z.string().default("jina-code-embeddings-1.5b"),
  JINA_DIMENSIONS: z.coerce.number().default(1536),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error(
    "Invalid environment configuration:",
    JSON.stringify(_env.error.format(), null, 2),
  );
  throw new Error(
    "Invalid environment configuration. Please check your .env file.",
  );
}

export const env = _env.data;
