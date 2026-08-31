import { ParserService } from "./parser.service.js";
import { JinaService } from "./jina.service.js";
import { PineconeService } from "./pinecone.service.js";
import { env } from "../config/env.js";
import { PineconeRecord } from "@pinecone-database/pinecone";

export class IngestionService {
  constructor(
    private parser: ParserService,
    private jina: JinaService,
    private pinecone: PineconeService,
  ) {}

  async processAndIndexPdf(
    buffer: Buffer,
    filename?: string,
    indexName: string = env.PINECONE_INDEX,
  ) {
    const text = await this.parser.extractText(buffer);
    const chunks = await this.parser.splitTextIntoChunks(text);
    const embeddings = await this.jina.generateEmbeddings(chunks);

    const pineconeVectors: PineconeRecord[] = embeddings.map(
      (embedding, idx) => {
        return {
          id: crypto.randomUUID(),
          values: embedding,
          metadata: {
            text: chunks[idx],
            chunkIndex: idx,
            ...(filename ? { filename } : {}),
          },
        };
      },
    );

    const namespace = filename || undefined;
    await this.pinecone.upsert(indexName, pineconeVectors, namespace);

    return { text, chunks, embeddings, indexName, namespace };
  }

  async queryPdf(
    question: string,
    filename: string,
    topK: number = 5,
    indexName: string = env.PINECONE_INDEX,
  ) {
    const [queryEmbedding] = await this.jina.generateEmbeddings([question]);

    const queryResult = await this.pinecone.query(
      indexName,
      queryEmbedding,
      topK,
      filename,
    );

    const matches = (queryResult.matches || []).map((match) => ({
      id: match.id,
      score: match.score,
      text: (match.metadata?.text as string) || "",
      metadata: match.metadata,
    }));

    return {
      question,
      filename,
      indexName,
      matches,
    };
  }

  async askQuestionAboutPdf(
    question: string,
    filename: string,
    topK: number = 5,
    indexName: string = env.PINECONE_INDEX,
  ) {
    const queryResult = await this.queryPdf(
      question,
      filename,
      topK,
      indexName,
    );
    const contextChunks = queryResult.matches
      .map((m) => m.text)
      .filter((t) => t.length > 0);

    const answer = await this.jina.generateAnswer(question, contextChunks);

    return {
      question,
      filename,
      answer,
      contextChunks: queryResult.matches,
    };
  }
}
