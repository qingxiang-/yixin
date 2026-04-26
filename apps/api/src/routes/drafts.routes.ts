import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { randomUUID } from 'crypto';

export async function draftRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.get('/', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const { type, page = '1', limit = '20' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let sql = 'SELECT * FROM drafts WHERE user_id = ?';
    const params: any[] = [userId];
    if (type) { sql += ' AND type = ?'; params.push(type); }
    sql += ' ORDER BY updated_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const items = db.prepare(sql).all(...params);
    let countSql = 'SELECT COUNT(*) as c FROM drafts WHERE user_id = ?';
    const countParams: any[] = [userId];
    if (type) { countSql += ' AND type = ?'; countParams.push(type); }
    const total = (db.prepare(countSql).get(...countParams) as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });

  fastify.post('/', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const body = z.object({ type: z.enum(['translation', 'decoding']), scene_type: z.string().optional(), content: z.string().min(1) }).parse(request.body);
    const id = randomUUID();
    db.prepare('INSERT INTO drafts (id, user_id, type, scene_type, content) VALUES (?, ?, ?, ?, ?)').run(id, userId, body.type, body.scene_type || null, body.content);
    const draft = db.prepare('SELECT * FROM drafts WHERE id = ?').get(id);
    return { code: 200, message: '保存成功', data: draft };
  });

  fastify.put('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const body = z.object({ scene_type: z.string().optional(), content: z.string().min(1) }).parse(request.body);
    const result = db.prepare('UPDATE drafts SET scene_type = ?, content = ? WHERE id = ? AND user_id = ?').run(body.scene_type || null, body.content, id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '草稿不存在' });
    return { code: 200, message: '更新成功', data: null };
  });

  fastify.delete('/:id', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const result = db.prepare('DELETE FROM drafts WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) return reply.status(404).send({ code: 404, message: '草稿不存在' });
    return { code: 200, message: '删除成功', data: null };
  });
}
