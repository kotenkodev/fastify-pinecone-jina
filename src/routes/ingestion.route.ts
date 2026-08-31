import { FastifyInstance } from "fastify";
import { ingestPdfSchema } from "../dtos/ingestion.dto.js";

export async function ingestionRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/health",
    {
      schema: {
        tags: ["Ingestion"],
        summary: "Check Ingestion service health",
      },
    },
    async () => {
      return { status: "ok", service: "ingestion-service" };
    },
  );

  fastify.post(
    "/process-pdf",
    {
      schema: {
        tags: ["Ingestion"],
        summary: "Process PDF file and extract embeddings",
        consumes: ["multipart/form-data"],
        body: ingestPdfSchema,
      },
    },
    async (request, reply) => {
      const data = await request.file();

      if (!data) {
        return reply.status(400).send({
          status: "error",
          message: "No PDF file uploaded",
        });
      }

      const buffer = await data.toBuffer();
      const fields = data.fields;
      const indexNameField = fields.indexName as { value?: string } | undefined;
      const indexName = indexNameField?.value;

      const result = await fastify.ingestion.processAndIndexPdf(
        buffer,
        indexName,
      );

      return {
        status: "ok",
        message: "PDF processed and indexed successfully",
        data: result,
      };
    },
  );
}
