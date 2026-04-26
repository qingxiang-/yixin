import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';

export async function userRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.get('/me', { preHandler: [auth] }, async (request, reply) => {
    const userId = request.user!.userId;
    const user = db.prepare(
      'SELECT id, phone, nickname, avatar, gender, age_range, created_at FROM users WHERE id = ?'
    ).get(userId) as any;
    if (!user) return reply.status(404).send({ code: 404, message: '用户不存在' });
    return { code: 200, message: 'success', data: user };
  });

  fastify.put('/me', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const schema = z.object({
      nickname: z.string().max(50).optional(),
      avatar: z.string().optional(),
      gender: z.number().min(0).max(2).optional(),
      ageRange: z.string().optional(),
    });
    const body = schema.parse(request.body);
    const sets: string[] = [];
    const vals: any[] = [];
    if (body.nickname !== undefined) { sets.push('nickname = ?'); vals.push(body.nickname); }
    if (body.avatar !== undefined) { sets.push('avatar = ?'); vals.push(body.avatar); }
    if (body.gender !== undefined) { sets.push('gender = ?'); vals.push(body.gender); }
    if (body.ageRange !== undefined) { sets.push('age_range = ?'); vals.push(body.ageRange); }
    if (sets.length) {
      vals.push(userId);
      db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...vals);
    }
    const user = db.prepare('SELECT id, phone, nickname, avatar, gender, age_range FROM users WHERE id = ?').get(userId);
    return { code: 200, message: '更新成功', data: user };
  });

  fastify.get('/me/membership', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const membership = db.prepare('SELECT * FROM memberships WHERE user_id = ?').get(userId);
    return { code: 200, message: 'success', data: membership };
  });

  fastify.get('/me/stats', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const t = db.prepare('SELECT COUNT(*) as c FROM translations WHERE user_id = ?').get(userId) as any;
    const d = db.prepare('SELECT COUNT(*) as c FROM decodings WHERE user_id = ?').get(userId) as any;
    const r = db.prepare('SELECT COUNT(*) as c FROM reports WHERE user_id = ?').get(userId) as any;
    const dr = db.prepare('SELECT COUNT(*) as c FROM drafts WHERE user_id = ?').get(userId) as any;
    const f = db.prepare('SELECT COUNT(*) as c FROM favorites WHERE user_id = ?').get(userId) as any;
    return {
      code: 200, message: 'success',
      data: { translationCount: t.c, decodingCount: d.c, reportCount: r.c, draftCount: dr.c, favoriteCount: f.c },
    };
  });
}
