import fp from "fastify-plugin";
import { ParserService } from "../services/parser.service.js";

declare module "fastify" {
  interface FastifyInstance {
    parser: ParserService;
  }
}

export const parserPlugin = fp(async (fastify) => {
  const parserService = new ParserService();
  fastify.decorate("parser", parserService);
});
