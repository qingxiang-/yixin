import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db, stringifyJson } from '../lib/db.js';
import { translateText } from '../lib/ai.js';
import { randomUUID } from 'crypto';

const createSchema = z.object({
  scene_type: z.enum(['intimate', 'workplace']),
  original_text: z.string().min(1).max(500),
  preferred_styles: z.array(z.string()).optional(),
});

export async function translationRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.post('/', { preHandler: [auth] }, async (request, reply) => {
    const userId = request.user!.userId;
    const body = createSchema.parse(request.body);

    // Check quota
    const membership = db.prepare('SELECT tier FROM memberships WHERE user_id = ?').get(userId) as any;
    const tier = membership?.tier || 'free';
    if (tier === 'free') {
      const today = new Date().toISOString().split('T')[0];
      const count = db.prepare(
        "SELECT COUNT(*) as c FROM translations WHERE user_id = ? AND date(created_at) = ?"
      ).get(userId, today) as any;
      if (count.c >= 3) {
        return reply.status(403).send({ code: 403, message: '今日免费次数已用完，请升级会员' });
      }
    }

    try {
      const aiResult = await translateText(body.scene_type, body.original_text);
      const id = randomUUID();
      db.prepare(
        'INSERT INTO translations (id, user_id, scene_type, original_text, optimized_text, suggestions, ai_raw_response) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(id, userId, body.scene_type, body.original_text,
        stringifyJson(aiResult.optimized_versions),
        stringifyJson(aiResult.suggestions),
        JSON.stringify(aiResult));

      db.prepare('UPDATE memberships SET total_usage = total_usage + 1, monthly_usage = monthly_usage + 1 WHERE user_id = ?').run(userId);

      db.prepare(
        'INSERT INTO reports (id, user_id, type, ref_id, scene_type, title) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(randomUUID(), userId, 'translation', id, body.scene_type, body.original_text.slice(0, 20) + '...');

      return {
        code: 200, message: 'success',
        data: {
          id, scene_type: body.scene_type, original_text: body.original_text,
          optimized_versions: aiResult.optimized_versions,
          suggestions: aiResult.suggestions,
          created_at: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('AI translation error:', error);
      return reply.status(500).send({ code: 500, message: 'AI 服务暂时不可用，请稍后重试' });
    }
  });

  fastify.get('/', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const { page = '1', limit = '20' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const items = db.prepare(
      'SELECT id, scene_type, original_text, optimized_text, suggestions, is_used, used_version, created_at FROM translations WHERE user_id = ? AND status != ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
    ).all(userId, 'deleted', parseInt(limit), offset) as any[];
    const total = (db.prepare('SELECT COUNT(*) as c FROM translations WHERE user_id = ? AND status != ?').get(userId, 'deleted') as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });

  fastify.get('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const item = db.prepare('SELECT * FROM translations WHERE id = ? AND user_id = ?').get(id, userId) as any;
    if (!item) return reply.status(404).send({ code: 404, message: '记录不存在' });
    return { code: 200, message: 'success', data: item };
  });

  fastify.put('/:id/use', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const { version } = z.object({ version: z.string() }).parse(request.body);
    const result = db.prepare('UPDATE translations SET is_used = 1, used_version = ? WHERE id = ? AND user_id = ?').run(version, id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '记录不存在' });
    return { code: 200, message: 'success', data: null };
  });

  fastify.delete('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const result = db.prepare("UPDATE translations SET status = 'deleted' WHERE id = ? AND user_id = ?").run(id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '记录不存在' });
    return { code: 200, message: '删除成功', data: null };
  });
}
