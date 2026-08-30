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
}
