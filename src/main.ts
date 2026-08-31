import Fastify from "fastify";
import { env } from "./config/env.js";
import { appRoutes } from "./routes/index.js";
import cors from "@fastify/cors";

import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";

import fastifyMultipart from "@fastify/multipart";

import { pineconePlugin } from "./plugins/pinecone.plugin.js";
import { jinaPlugin } from "./plugins/jina.plugin.js";
import { parserPlugin } from "./plugins/parser.plugin.js";
import { ingestionPlugin } from "./plugins/ingestion.plugin.js";

const fastify = Fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>();

fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

fastify.setErrorHandler((error: any, request, reply) => {
  fastify.log.error(error);

  const statusCode = error.statusCode ?? 500;
  reply.status(statusCode).send({
    status: "error",
    message: error.message || "Internal server error",
  });
});

await fastify.register(cors, { origin: true });
await fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

await fastify.register(pineconePlugin);
await fastify.register(jinaPlugin);
await fastify.register(parserPlugin);
await fastify.register(ingestionPlugin);

await fastify.register(fastifySwagger, {
  transform: jsonSchemaTransform,
  openapi: {
    info: {
      title: "Pinecone API",
      description:
        "API for managing Pinecone vector database indexes and AI services",
      version: "1.0.0",
    },
    tags: [
      { name: "Pinecone", description: "Pinecone Index Management Endpoints" },
      { name: "Jina", description: "Jina AI Embeddings Endpoints" },
      {
        name: "Parser",
        description: "Document Parsing and Text Extraction Endpoints",
      },
      {
        name: "Ingestion",
        description: "Document Processing and Vector Ingestion Endpoints",
      },
    ],
  },
});

await fastify.register(fastifySwaggerUi, {
  routePrefix: "/documentation",
  uiConfig: {
    docExpansion: "full",
    deepLinking: false,
    tagsSorter: "alpha",
  },
});

fastify.register(appRoutes, { prefix: "/api" });

fastify.get("/", async () => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

const start = async () => {
  try {
    await fastify.listen({ port: env.PORT, host: "0.0.0.0" });
    console.log(`Server listening on port ${env.PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
