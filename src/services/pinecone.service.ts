import { Pinecone } from "@pinecone-database/pinecone";
import { env } from "../config/env.js";

export class PineconeService {
  private readonly pc: Pinecone;

  constructor() {
    this.pc = new Pinecone({
      apiKey: env.PINECONE_API_KEY,
    });
  }

  async createIndex(name: string) {
    await this.pc.createIndex({
      name: name,
      dimension: env.JINA_DIMENSIONS,
      metric: "cosine",
      spec: {
        serverless: {
          cloud: "aws",
          region: env.PINECONE_REGION,
        },
      },
    });
  }

  async deleteIndex(name: string) {
    await this.pc.deleteIndex(name);
  }

  async describeIndex(name: string) {
    return await this.pc.describeIndex(name);
  }

  async getAllIndexes() {
    const result = await this.pc.listIndexes();

    if (!result.indexes) {
      throw new Error("No indexes found");
    }

    return result.indexes;
  }
}
