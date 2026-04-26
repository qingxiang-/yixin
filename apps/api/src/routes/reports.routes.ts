import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';

export async function reportRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.get('/', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const { type, page = '1', limit = '20' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let sql = 'SELECT * FROM reports WHERE user_id = ?';
    const params: any[] = [userId];
    if (type) { sql += ' AND type = ?'; params.push(type); }
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const items = db.prepare(sql).all(...params);
    let countSql = 'SELECT COUNT(*) as c FROM reports WHERE user_id = ?';
    const countParams: any[] = [userId];
    if (type) { countSql += ' AND type = ?'; countParams.push(type); }
    const total = (db.prepare(countSql).get(...countParams) as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });

  fastify.get('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const item = db.prepare('SELECT * FROM reports WHERE id = ? AND user_id = ?').get(id, userId);
    if (!item) return reply.status(404).send({ code: 404, message: '报告不存在' });
    return { code: 200, message: 'success', data: item };
  });

  fastify.post('/:id/reflection', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const { note } = z.object({ note: z.string().min(1).max(1000) }).parse(request.body);
    const result = db.prepare('UPDATE reports SET reflection_note = ? WHERE id = ? AND user_id = ?').run(note, id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '报告不存在' });
    return { code: 200, message: '添加反思笔记成功', data: null };
  });

  fastify.get('/weekly/list', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const { page = '1', limit = '10' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const items = db.prepare('SELECT * FROM weekly_reports WHERE user_id = ? ORDER BY week_start DESC LIMIT ? OFFSET ?').all(userId, parseInt(limit), offset);
    const total = (db.prepare('SELECT COUNT(*) as c FROM weekly_reports WHERE user_id = ?').get(userId) as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });

  fastify.get('/weekly/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const item = db.prepare('SELECT * FROM weekly_reports WHERE id = ? AND user_id = ?').get(id, userId);
    if (!item) return reply.status(404).send({ code: 404, message: '周报不存在' });
    return { code: 200, message: 'success', data: item };
  });
}
