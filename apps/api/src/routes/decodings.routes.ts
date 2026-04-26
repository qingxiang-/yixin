import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db, stringifyJson } from '../lib/db.js';
import { decodeText } from '../lib/ai.js';
import { randomUUID } from 'crypto';

const createSchema = z.object({
  original_text: z.string().min(1).max(500),
  partner_role: z.enum(['lover', 'hr', 'superior', 'classmate']),
});

export async function decodingRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.post('/', { preHandler: [auth] }, async (request, reply) => {
    const userId = request.user!.userId;
    const body = createSchema.parse(request.body);

    const membership = db.prepare('SELECT tier FROM memberships WHERE user_id = ?').get(userId) as any;
    const tier = membership?.tier || 'free';
    if (tier === 'free') {
      const today = new Date().toISOString().split('T')[0];
      const count = db.prepare("SELECT COUNT(*) as c FROM decodings WHERE user_id = ? AND date(created_at) = ?").get(userId, today) as any;
      if (count.c >= 3) {
        return reply.status(403).send({ code: 403, message: '今日免费次数已用完，请升级会员' });
      }
    }

    try {
      const aiResult = await decodeText(body.original_text, body.partner_role);
      const id = randomUUID();
      db.prepare(
        'INSERT INTO decodings (id, user_id, original_text, partner_role, surface_meaning, emotion_analysis, underlying_need, suggested_reply, ai_raw_response) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(id, userId, body.original_text, body.partner_role,
        aiResult.surface_meaning,
        stringifyJson(aiResult.emotion_analysis),
        aiResult.underlying_need,
        stringifyJson(aiResult.suggested_replies),
        JSON.stringify(aiResult));

      db.prepare('UPDATE memberships SET total_usage = total_usage + 1, monthly_usage = monthly_usage + 1 WHERE user_id = ?').run(userId);

      db.prepare(
        'INSERT INTO reports (id, user_id, type, ref_id, title) VALUES (?, ?, ?, ?, ?)'
      ).run(randomUUID(), userId, 'decoding', id, body.original_text.slice(0, 20) + '...');

      return {
        code: 200, message: 'success',
        data: {
          id, original_text: body.original_text, partner_role: body.partner_role,
          surface_meaning: aiResult.surface_meaning,
          emotion_analysis: aiResult.emotion_analysis,
          underlying_need: aiResult.underlying_need,
          suggested_replies: aiResult.suggested_replies,
          created_at: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('AI decoding error:', error);
      return reply.status(500).send({ code: 500, message: 'AI 服务暂时不可用，请稍后重试' });
    }
  });

  fastify.get('/', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const { page = '1', limit = '20' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const items = db.prepare('SELECT * FROM decodings WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?').all(userId, parseInt(limit), offset);
    const total = (db.prepare('SELECT COUNT(*) as c FROM decodings WHERE user_id = ?').get(userId) as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });

  fastify.get('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const item = db.prepare('SELECT * FROM decodings WHERE id = ? AND user_id = ?').get(id, userId);
    if (!item) return reply.status(404).send({ code: 404, message: '记录不存在' });
    return { code: 200, message: 'success', data: item };
  });

  fastify.put('/:id/use', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const result = db.prepare('UPDATE decodings SET is_used = 1 WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '记录不存在' });
    return { code: 200, message: 'success', data: null };
  });

  fastify.delete('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const result = db.prepare('DELETE FROM decodings WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '记录不存在' });
    return { code: 200, message: '删除成功', data: null };
  });
}
