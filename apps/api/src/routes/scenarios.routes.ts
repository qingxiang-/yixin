import { FastifyInstance } from 'fastify';
import { db } from '../lib/db.js';

export async function scenarioRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.get('/', async (request) => {
    const { category, scene_type, page = '1', limit = '20' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let sql = 'SELECT id, category, scene_type, title, subtitle, cover_image, difficulty, is_premium, view_count, favorite_count, created_at FROM scenarios WHERE 1=1';
    const params: any[] = [];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    if (scene_type) { sql += ' AND scene_type = ?'; params.push(scene_type); }
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const items = db.prepare(sql).all(...params);
    let countSql = 'SELECT COUNT(*) as c FROM scenarios WHERE 1=1';
    const countParams: any[] = [];
    if (category) { countSql += ' AND category = ?'; countParams.push(category); }
    if (scene_type) { countSql += ' AND scene_type = ?'; countParams.push(scene_type); }
    const total = (db.prepare(countSql).get(...countParams) as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const item = db.prepare('SELECT * FROM scenarios WHERE id = ?').get(id);
    if (!item) return reply.status(404).send({ code: 404, message: '方案不存在' });
    db.prepare('UPDATE scenarios SET view_count = view_count + 1 WHERE id = ?').run(id);
    return { code: 200, message: 'success', data: item };
  });

  fastify.get('/search', async (request) => {
    const { q } = request.query as { q: string };
    const items = db.prepare('SELECT * FROM scenarios WHERE title LIKE ? OR subtitle LIKE ? LIMIT 20').all(`%${q}%`, `%${q}%`);
    return { code: 200, message: 'success', data: items };
  });

  fastify.get('/hot/list', async () => {
    const items = db.prepare('SELECT id, title, subtitle, cover_image, scene_type, view_count FROM scenarios ORDER BY view_count DESC LIMIT 10').all();
    return { code: 200, message: 'success', data: items };
  });

  fastify.post('/:id/favorite', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    try {
      db.prepare('INSERT INTO favorites (id, user_id, type, ref_id) VALUES (?, ?, ?, ?)').run(crypto.randomUUID(), userId, 'scenario', id);
      db.prepare('UPDATE scenarios SET favorite_count = favorite_count + 1 WHERE id = ?').run(id);
      return { code: 200, message: '收藏成功', data: null };
    } catch {
      return reply.status(400).send({ code: 400, message: '已收藏' });
    }
  });

  fastify.delete('/:id/favorite', { preHandler: [auth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const result = db.prepare('DELETE FROM favorites WHERE user_id = ? AND type = ? AND ref_id = ?').run(userId, 'scenario', id);
    if (result.changes > 0) {
      db.prepare('UPDATE scenarios SET favorite_count = favorite_count - 1 WHERE id = ?').run(id);
    }
    return { code: 200, message: '取消收藏成功', data: null };
  });

  fastify.get('/:id/favorite', { preHandler: [auth] }, async (request) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.userId;
    const fav = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND type = ? AND ref_id = ?').get(userId, 'scenario', id);
    return { code: 200, message: 'success', data: { isFavorited: !!fav } };
  });
}
