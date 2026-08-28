import Fastify from "fastify";
import dotenv from "dotenv";
import { appRoutes } from "./routes/index.js";

dotenv.config();

const fastify = Fastify({
  logger: true,
});

fastify.register(appRoutes, { prefix: "/api" });

fastify.get("/", async (request, reply) => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

const PORT = Number(process.env.PORT) || 3000;

const start = async () => {
  try {
    await fastify.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`Server listening on port ${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
