import fp from "fastify-plugin";
import { IngestionService } from "../services/ingestion.service.js";

declare module "fastify" {
  interface FastifyInstance {
    ingestion: IngestionService;
  }
}

export const ingestionPlugin = fp(async (fastify) => {
  const ingestionService = new IngestionService(
    fastify.parser,
    fastify.jina,
    fastify.pinecone,
  );
  fastify.decorate("ingestion", ingestionService);
});
