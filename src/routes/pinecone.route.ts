import { FastifyInstance } from "fastify";
import {
  createIndex,
  deleteIndex,
  getIndex,
} from "../services/pinecone.service.js";

interface IndexBody {
  name: string;
}

interface IndexQuery {
  name: string;
}

export async function pineconeRoutes(fastify: FastifyInstance) {
  fastify.get("/health", async () => {
    return { status: "ok", service: "pinecone-service" };
  });

  fastify.post<{ Body: IndexBody }>("/create", async (request, reply) => {
    const { name } = request.body;

    const index = await getIndex(name);

    if (index) {
      return reply.status(400).send({
        status: "error",
        message: "Index already exists",
      });
    }

    await createIndex(name);

    return {
      status: "ok",
      message: "Index created successfully",
    };
  });

  fastify.delete<{ Body: IndexBody }>("/delete", async (request) => {
    const { name } = request.body;

    await deleteIndex(name);

    return {
      status: "ok",
      message: "Index deleted successfully",
    };
  });

  fastify.get<{ Querystring: IndexQuery }>("/", async (request) => {
    const { name } = request.query;

    const index = await getIndex(name);

    return {
      status: "ok",
      message: "Index description",
      data: index,
    };
  });
}
