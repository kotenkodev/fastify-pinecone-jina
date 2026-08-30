import fp from "fastify-plugin";
import { PineconeService } from "../services/pinecone.service.js";

declare module "fastify" {
  interface FastifyInstance {
    pinecone: PineconeService;
  }
}

export const pineconePlugin = fp(async (fastify) => {
  const pineconeService = new PineconeService();
  fastify.decorate("pinecone", pineconeService);
});
