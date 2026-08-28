import { FastifyInstance } from "fastify";
import { authenticationRoutes } from "./authentication.route.js";

export async function appRoutes(fastify: FastifyInstance) {
  fastify.register(authenticationRoutes, { prefix: "/auth" });
}

export * from "./authentication.route.js";
