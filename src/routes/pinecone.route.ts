import { FastifyInstance } from "fastify";
import {
  createIndex,
  deleteIndex,
  getIndex,
} from "../services/pinecone.service.js";
import { indexNameSchema } from "../dtos/pinecone.dto.js";

export async function pineconeRoutes(fastify: FastifyInstance) {
  fastify.get(
    "/health",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Check Pinecone service health",
      },
    },
    async () => {
      return { status: "ok", service: "pinecone-service" };
    }
  );

  fastify.post(
    "/create",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Create a new Pinecone index",
        body: indexNameSchema,
      },
    },
    async (request, reply) => {
      const { name } = request.body as { name: string };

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
    }
  );

  fastify.delete(
    "/delete",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Delete a Pinecone index",
        body: indexNameSchema,
      },
    },
    async (request) => {
      const { name } = request.body as { name: string };

      await deleteIndex(name);

      return {
        status: "ok",
        message: "Index deleted successfully",
      };
    }
  );

  fastify.get(
    "/",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Get Pinecone index description",
        querystring: indexNameSchema,
      },
    },
    async (request) => {
      const { name } = request.query as { name: string };

      const index = await getIndex(name);

      return {
        status: "ok",
        message: "Index description",
        data: index,
      };
    }
  );
}
