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
  fastify.get(
    "/health",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Check Pinecone service health",
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
              service: { type: "string" },
            },
          },
        },
      },
    },
    async () => {
      return { status: "ok", service: "pinecone-service" };
    }
  );

  fastify.post<{ Body: IndexBody }>(
    "/create",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Create a new Pinecone index",
        body: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", description: "Name of the Pinecone index to create" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
              message: { type: "string" },
            },
          },
          400: {
            type: "object",
            properties: {
              status: { type: "string" },
              message: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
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
    }
  );

  fastify.delete<{ Body: IndexBody }>(
    "/delete",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Delete a Pinecone index",
        body: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", description: "Name of the Pinecone index to delete" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
              message: { type: "string" },
            },
          },
        },
      },
    },
    async (request) => {
      const { name } = request.body;

      await deleteIndex(name);

      return {
        status: "ok",
        message: "Index deleted successfully",
      };
    }
  );

  fastify.get<{ Querystring: IndexQuery }>(
    "/",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Get Pinecone index description",
        querystring: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", description: "Name of the Pinecone index to describe" },
          },
        },
      },
    },
    async (request) => {
      const { name } = request.query;

      const index = await getIndex(name);

      return {
        status: "ok",
        message: "Index description",
        data: index,
      };
    }
  );
}
