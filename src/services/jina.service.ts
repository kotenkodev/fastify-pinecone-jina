import { env } from "../config/env.js";

export class JinaService {
  private readonly jinaApiKey: string;
  private readonly model: string;
  private readonly dimensions: number;

  constructor() {
    this.jinaApiKey = env.JINA_API_KEY;
    this.model = env.JINA_MODEL;
    this.dimensions = env.JINA_DIMENSIONS;
  }

  async generateEmbeddings(chunks: string[], task?: string) {
    const defaultTask = this.model.includes("code")
      ? "nl2code.query"
      : "retrieval.query";

    const res = await fetch("https://api.jina.ai/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.jinaApiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        task: task ?? defaultTask,
        dimensions: this.dimensions,
        input: chunks,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Jina AI embeddings request failed (${res.status}): ${errText}`,
      );
    }

    const data = (await res.json()) as {
      data: Array<{ embedding: number[] }>;
    };

    const embedding = data?.data?.[0]?.embedding;
    if (!embedding || embedding.length === 0) {
      throw new Error("Jina AI returned an empty or invalid embedding vector");
    }

    return embedding;
  }
}
