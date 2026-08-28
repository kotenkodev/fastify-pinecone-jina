import { Pinecone } from "@pinecone-database/pinecone";
import { env } from "../config/env.js";

const pc = new Pinecone({
  apiKey: env.PINECONE_API_KEY,
});

export const createIndex = async (name: string) => {
  await pc.createIndex({
    name: name,
    dimension: 1536,
    metric: "cosine",
    spec: {
      serverless: {
        cloud: "aws",
        region: env.PINECONE_REGION,
      },
    },
  });
};

export const deleteIndex = async (name: string) => {
  await pc.deleteIndex(name);
};

export const getIndex = async (name: string) => {
  return pc.Index({ name: name });
};
