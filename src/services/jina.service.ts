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
    if (!chunks || chunks.length === 0) {
      throw new Error("No text chunks provided for embedding generation");
    }

    const cleanedChunks = chunks
      .map((chunk) => {
        const wellFormed =
          typeof (chunk as any).toWellFormed === "function"
            ? (chunk as any).toWellFormed()
            : chunk;
        return wellFormed
          .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
          .replace(/[\uD800-\uDFFF]/g, "")
          .trim();
      })
      .filter((chunk) => chunk.length > 0);

    if (cleanedChunks.length === 0) {
      throw new Error("No valid text found in chunks to encode");
    }

    const isMultiple = cleanedChunks.length > 1;
    const defaultTask = this.model.includes("code")
      ? isMultiple
        ? "nl2code.passage"
        : "nl2code.query"
      : isMultiple
        ? "retrieval.passage"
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
        input: cleanedChunks,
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

    if (!data?.data || data.data.length === 0) {
      throw new Error("Jina AI returned an empty or invalid embedding vector");
    }

    return data.data.map((item) => item.embedding);
  }
}
