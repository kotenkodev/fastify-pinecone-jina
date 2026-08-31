import { PDFParse } from "pdf-parse";

export class ParserService {
  async extractText(fileBuffer: Buffer): Promise<string> {
    const parser = new PDFParse({ data: fileBuffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  async splitTextIntoChunks(
    text: string,
    chunk_size: number = 1000,
    chunk_overlap: number = 200,
  ): Promise<string[]> {
    const chunks: string[] = [];

    for (let i = 0; i < text.length; i += chunk_size - chunk_overlap) {
      const chunk = text.slice(i, i + chunk_size);
      if (chunk.trim()) {
        chunks.push(chunk);
      }
    }

    return chunks;
  }
}
