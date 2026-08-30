import { FastifyInstance } from "fastify";
import { pineconeRoutes } from "./pinecone.route.js";
import { jinaRoutes } from "./jina.route.js";
import { parserRoutes } from "./parser.route.js";

export async function appRoutes(fastify: FastifyInstance) {
  fastify.register(pineconeRoutes, { prefix: "/pinecone" });
  fastify.register(jinaRoutes, { prefix: "/jina" });
  fastify.register(parserRoutes, { prefix: "/parser" });
}

export * from "./pinecone.route.js";
export * from "./jina.route.js";
export * from "./parser.route.js";
