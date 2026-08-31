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

    let finalTask = task ?? defaultTask;
    if (this.model.includes("code")) {
      if (finalTask === "retrieval.query") finalTask = "nl2code.query";
      if (finalTask === "retrieval.passage") finalTask = "nl2code.passage";
    } else {
      if (finalTask === "nl2code.query") finalTask = "retrieval.query";
      if (finalTask === "nl2code.passage") finalTask = "retrieval.passage";
    }

    const res = await fetch("https://api.jina.ai/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.jinaApiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        task: finalTask,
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

  async generateAnswer(question: string, contextChunks: string[]) {
    if (!contextChunks || contextChunks.length === 0) {
      return "No relevant context found in the specified PDF document to answer your question.";
    }

    const contextText = contextChunks
      .map((chunk, i) => `[Context Chunk ${i + 1}]:\n${chunk}`)
      .join("\n\n");

    const prompt = `You are a helpful AI assistant. Answer the user's question accurately using ONLY the provided document context below. If the answer cannot be deduced from the context, state that clearly.

${contextText}

Question: ${question}
Answer:`;

    try {
      const res = await fetch(
        "https://deepsearch.jina.ai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.jinaApiKey}`,
          },
          body: JSON.stringify({
            model: "jina-deepsearch-v1",
            messages: [
              {
                role: "system",
                content:
                  "You are an expert Q&A assistant. Answer user questions based strictly on the provided context.",
              },
              {
                role: "user",
                content: prompt,
              },
            ],
          }),
        },
      );

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const answer = data?.choices?.[0]?.message?.content;
        if (answer) {
          return answer.trim();
        }
      }
    } catch {
      // Fallback gracefully to context synthesis
    }

    return `Based on the retrieved document context:\n\n${contextChunks.join("\n\n")}`;
  }
}
