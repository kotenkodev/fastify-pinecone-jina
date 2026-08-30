import { FastifyInstance } from "fastify";
import { pineconeRoutes } from "./pinecone.route.js";
import { jinaRoutes } from "./jina.route.js";

export async function appRoutes(fastify: FastifyInstance) {
  fastify.register(pineconeRoutes, { prefix: "/pinecone" });
  fastify.register(jinaRoutes, { prefix: "/jina" });
}

export * from "./pinecone.route.js";
export * from "./jina.route.js";
