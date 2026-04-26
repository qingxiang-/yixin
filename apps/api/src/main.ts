import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config/index.js';
import { registerAuthPlugin } from './plugins/auth.js';
import { authRoutes } from './routes/auth.routes.js';
import { userRoutes } from './routes/users.routes.js';
import { translationRoutes } from './routes/translations.routes.js';
import { decodingRoutes } from './routes/decodings.routes.js';
import { scenarioRoutes } from './routes/scenarios.routes.js';
import { reportRoutes } from './routes/reports.routes.js';
import { draftRoutes } from './routes/drafts.routes.js';
import { favoriteRoutes } from './routes/favorites.routes.js';
import { membershipRoutes } from './routes/membership.routes.js';

const app = Fastify({
  logger: config.nodeEnv === 'development',
});

// Register plugins
await app.register(cors, {
  origin: true,
  credentials: true,
});

await registerAuthPlugin(app);

// Register routes
await app.register(authRoutes, { prefix: '/api/v1/auth' });
await app.register(userRoutes, { prefix: '/api/v1/users' });
await app.register(translationRoutes, { prefix: '/api/v1/translations' });
await app.register(decodingRoutes, { prefix: '/api/v1/decodings' });
await app.register(scenarioRoutes, { prefix: '/api/v1/scenarios' });
await app.register(reportRoutes, { prefix: '/api/v1/reports' });
await app.register(draftRoutes, { prefix: '/api/v1/drafts' });
await app.register(favoriteRoutes, { prefix: '/api/v1/favorites' });
await app.register(membershipRoutes, { prefix: '/api/v1/membership' });

// Health check
app.get('/health', async () => ({ status: 'ok', timestamp: Date.now() }));

// Global error handler
app.setErrorHandler((error, request, reply) => {
  if (error.validation) {
    return reply.status(400).send({
      code: 400,
      message: `参数错误: ${error.message}`,
    });
  }
  console.error(error);
  return reply.status(500).send({
    code: 500,
    message: '服务器内部错误',
  });
});

// Start server
try {
  await app.listen({ port: config.port, host: config.host });
  console.log(`Server running at http://${config.host}:${config.port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
