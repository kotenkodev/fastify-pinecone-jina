import { FastifyInstance } from "fastify";
import { Pinecone } from "@pinecone-database/pinecone";
import dotenv from "dotenv";

dotenv.config();

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY || "",
});

const index = pc.index(process.env.PINECONE_INDEX || "");

export async function authenticationRoutes(fastify: FastifyInstance) {
  fastify.get("/health", async (request, reply) => {
    return { status: "ok", service: "auth-service" };
  });
}
