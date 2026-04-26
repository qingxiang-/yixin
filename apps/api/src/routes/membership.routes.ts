import { FastifyInstance } from 'fastify';
import { db } from '../lib/db.js';

export async function membershipRoutes(fastify: FastifyInstance) {
  const auth = (fastify as any).authenticate;

  fastify.get('/plans', async () => {
    const plans = [
      { id: 'free', name: '免费版', price: 0, features: ['每日3次发前优化', '每日3次收后解码', '基础场景方案'] },
      { id: 'monthly', name: '月度会员', price: 19.9, features: ['不限次发前优化', '不限次收后解码', '全部场景方案', '深度沟通报告', '优先客服'] },
      { id: 'yearly', name: '年度会员', price: 168, features: ['不限次发前优化', '不限次收后解码', '全部场景方案', '深度沟通报告', '优先客服', '年度专享优惠'] },
    ];
    return { code: 200, message: 'success', data: plans };
  });

  fastify.post('/subscribe', { preHandler: [auth] }, async (request, reply) => {
    const userId = request.user!.userId;
    const { plan } = request.body as { plan: string };
    const now = new Date();
    let expireAt: string;
    if (plan === 'monthly') {
      expireAt = new Date(now.getTime() + 30 * 86400000).toISOString();
    } else if (plan === 'yearly') {
      expireAt = new Date(now.getTime() + 365 * 86400000).toISOString();
    } else {
      return reply.status(400).send({ code: 400, message: '无效套餐' });
    }
    db.prepare('UPDATE memberships SET tier = ?, expire_at = ? WHERE user_id = ?').run(plan, expireAt, userId);
    return { code: 200, message: '订阅成功', data: { tier: plan, expireAt } };
  });
}
