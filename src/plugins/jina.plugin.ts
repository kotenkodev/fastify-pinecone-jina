import fp from "fastify-plugin";
import { JinaService } from "../services/jina.service.js";

declare module "fastify" {
  interface FastifyInstance {
    jina: JinaService;
  }
}

export const jinaPlugin = fp(async (fastify) => {
  const jinaService = new JinaService();
  fastify.decorate("jina", jinaService);
});
