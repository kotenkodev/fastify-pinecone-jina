import { FastifyInstance } from "fastify";
import {
  ingestPdfSchema,
  queryPdfSchema,
  QueryPdfDto,
  askQuestionSchema,
  AskQuestionDto,
} from "../dtos/ingestion.dto.js";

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
        data.filename,
        indexName,
      );

      return {
        status: "ok",
        message: "PDF processed and indexed successfully",
        data: result,
      };
    },
  );

  fastify.post(
    "/query-pdf",
    {
      schema: {
        tags: ["Ingestion"],
        summary: "Query indexed PDF content in a specific namespace (filename)",
        body: queryPdfSchema,
      },
    },
    async (request, reply) => {
      const { question, filename, topK, indexName } =
        request.body as QueryPdfDto;

      const result = await fastify.ingestion.queryPdf(
        question,
        filename,
        topK,
        indexName,
      );

      return {
        status: "ok",
        message: "Query executed successfully",
        data: result,
      };
    },
  );

  fastify.post(
    "/ask-pdf",
    {
      schema: {
        tags: ["Ingestion"],
        summary: "Ask AI a question about a PDF using RAG over its namespace",
        body: askQuestionSchema,
      },
    },
    async (request, reply) => {
      const { question, filename, topK, indexName } =
        request.body as AskQuestionDto;

      const result = await fastify.ingestion.askQuestionAboutPdf(
        question,
        filename,
        topK,
        indexName,
      );

      return {
        status: "ok",
        message: "AI question processed successfully",
        data: result,
      };
    },
  );
}
