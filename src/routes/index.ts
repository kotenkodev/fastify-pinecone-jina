import { FastifyInstance } from "fastify";
import { pineconeRoutes } from "./pinecone.route.js";

export async function appRoutes(fastify: FastifyInstance) {
  fastify.register(pineconeRoutes, { prefix: "/pinecone" });
}

export * from "./pinecone.route.js";
