import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { config } from '../config/index.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      userId: string;
      phone: string;
    };
  }
}

export async function registerAuthPlugin(fastify: FastifyInstance) {
  await fastify.register(jwt, {
    secret: config.jwtSecret,
    sign: {
      expiresIn: config.jwtExpiresIn,
    },
  });

  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const auth = request.headers.authorization;
      if (!auth || !auth.startsWith('Bearer ')) {
        return reply.status(401).send({ code: 401, message: '缺少认证令牌' });
      }
      const token = auth.replace('Bearer ', '');
      const decoded = await request.jwtVerify<{ userId: string; phone: string }>();
      request.user = { userId: decoded.userId, phone: decoded.phone };
    } catch {
      return reply.status(401).send({ code: 401, message: '认证令牌无效或已过期' });
    }
  });
}

export default fp(registerAuthPlugin);
