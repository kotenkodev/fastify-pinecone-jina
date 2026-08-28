import Fastify from "fastify";
import { env } from "./config/env.js";
import { appRoutes } from "./routes/index.js";

const fastify = Fastify({
  logger: true,
});

fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);

  const statusCode = error.statusCode ?? 500;
  reply.status(statusCode).send({
    status: "error",
    message: error.message || "Internal server error",
  });
});

fastify.register(appRoutes, { prefix: "/api" });

fastify.get("/", async (request, reply) => {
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
