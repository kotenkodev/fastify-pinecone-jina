import { FastifyInstance } from "fastify";
import { IndexNameDto, indexNameSchema } from "../dtos/pinecone.dto.js";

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
    },
  );

  fastify.post(
    "/index/create",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Create a new Pinecone index",
        body: indexNameSchema,
      },
    },
    async (request) => {
      const { name } = request.body as IndexNameDto;

      await fastify.pinecone.createIndex(name);

      return {
        status: "ok",
        message: "Index created successfully",
      };
    },
  );

  fastify.delete(
    "/index/delete",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Delete a Pinecone index",
        body: indexNameSchema,
      },
    },
    async (request) => {
      const { name } = request.body as IndexNameDto;

      await fastify.pinecone.deleteIndex(name);

      return {
        status: "ok",
        message: "Index deleted successfully",
      };
    },
  );

  fastify.get(
    "/index/list",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Get list of Pinecone indexes",
      },
    },
    async () => {
      const indexes = await fastify.pinecone.getAllIndexes();

      return {
        status: "ok",
        message: "List of Pinecone indexes",
        data: indexes,
      };
    },
  );

  fastify.get(
    "/index",
    {
      schema: {
        tags: ["Pinecone"],
        summary: "Get Pinecone index description",
        querystring: indexNameSchema,
      },
    },
    async (request) => {
      const { name } = request.query as IndexNameDto;

      const index = await fastify.pinecone.describeIndex(name);

      return {
        status: "ok",
        message: "Index description",
        data: index,
      };
    },
  );
}
