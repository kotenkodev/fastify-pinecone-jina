import { ParserService } from "./parser.service.js";
import { JinaService } from "./jina.service.js";
import { PineconeService } from "./pinecone.service.js";
import { env } from "../config/env.js";

export class IngestionService {
  constructor(
    private parser: ParserService,
    private jina: JinaService,
    private pinecone: PineconeService,
  ) {}

  async processAndIndexPdf(
    buffer: Buffer,
    indexName: string = env.PINECONE_INDEX,
  ) {
    const text = await this.parser.extractText(buffer);
    const chunks = await this.parser.splitTextIntoChunks(text);
    const embeddings = await this.jina.generateEmbeddings(chunks);

    return { text, chunks, embeddings, indexName };
  }
}
