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

import { pineconePlugin } from "./plugins/pinecone.plugin.js";
import { jinaPlugin } from "./plugins/jina.plugin.js";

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

await fastify.register(pineconePlugin);
await fastify.register(jinaPlugin);

await fastify.register(fastifySwagger, {
  transform: jsonSchemaTransform,
  openapi: {
    info: {
      title: "Pinecone API",
      description: "API for managing Pinecone vector database indexes",
      version: "1.0.0",
    },
    tags: [
      { name: "Pinecone", description: "Pinecone Index Management Endpoints" },
    ],
  },
});

await fastify.register(fastifySwaggerUi, {
  routePrefix: "/documentation",
  uiConfig: {
    docExpansion: "full",
    deepLinking: false,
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
