import { FastifyInstance } from "fastify";
import { embeddingsSchema, EmbeddingsDto } from "../dtos/jina.dto.js";

export async function jinaRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/health",
    {
      schema: {
        tags: ["Jina"],
        summary: "Check Jina service health",
      },
    },
    async () => {
      return { status: "ok", service: "jina-service" };
    },
  );

  fastify.post(
    "/embeddings",
    {
      schema: {
        tags: ["Jina"],
        summary: "Generate embeddings",
        body: embeddingsSchema,
      },
    },
    async (request) => {
      const { query, task } = request.body as EmbeddingsDto;

      const embedding = await fastify.jina.generateEmbeddings([query], task);

      return {
        status: "ok",
        message: "Embeddings generated successfully",
        data: embedding,
      };
    },
  );
}
