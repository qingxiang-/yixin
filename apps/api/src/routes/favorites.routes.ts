import { FastifyInstance } from 'fastify';
import { db } from '../lib/db.js';

export async function favoriteRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.get('/', { preHandler: [auth] }, async (request) => {
    const userId = request.user!.userId;
    const { type, page = '1', limit = '20' } = request.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let sql = `SELECT f.*, s.title as scenario_title, s.subtitle as scenario_subtitle, s.cover_image as scenario_cover, s.scene_type as scenario_scene_type
               FROM favorites f LEFT JOIN scenarios s ON f.ref_id = s.id WHERE f.user_id = ?`;
    const params: any[] = [userId];
    if (type) { sql += ' AND f.type = ?'; params.push(type); }
    sql += ' ORDER BY f.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const items = db.prepare(sql).all(...params);
    let countSql = 'SELECT COUNT(*) as c FROM favorites WHERE user_id = ?';
    const countParams: any[] = [userId];
    if (type) { countSql += ' AND type = ?'; countParams.push(type); }
    const total = (db.prepare(countSql).get(...countParams) as any).c;
    return { code: 200, message: 'success', data: { items, total, page: parseInt(page), limit: parseInt(limit) } };
  });
}
