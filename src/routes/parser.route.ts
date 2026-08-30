import { FastifyInstance } from "fastify";
import { extractTextSchema } from "../dtos/parser.dto.js";

export async function parserRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/health",
    {
      schema: {
        tags: ["Parser"],
        summary: "Check Parser service health",
      },
    },
    async () => {
      return { status: "ok", service: "parser-service" };
    },
  );

  fastify.post(
    "/extract-text",
    {
      schema: {
        tags: ["Parser"],
        summary: "Extract text from PDF file",
        consumes: ["multipart/form-data"],
        body: extractTextSchema,
      },
    },
    async (request, reply) => {
      const data = await request.file();

      if (!data) {
        return reply.status(400).send({
          status: "error",
          message: "No file uploaded",
        });
      }

      const buffer = await data.toBuffer();
      console.log(buffer);
      const text = await fastify.parser.extractText(buffer);

      return {
        status: "ok",
        message: "Text extracted successfully",
        data: text,
      };
    },
  );
}
