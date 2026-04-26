import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { randomUUID } from 'crypto';

const registerSchema = z.object({
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),
  password: z.string().min(6, '密码至少6位'),
  nickname: z.string().optional(),
});

const loginSchema = z.object({
  phone: z.string(),
  password: z.string(),
});

export async function authRoutes(fastify: FastifyInstance) {
  fastify.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);

    const existing = db.prepare('SELECT id FROM users WHERE phone = ?').get(body.phone);
    if (existing) {
      return reply.status(400).send({ code: 400, message: '手机号已注册' });
    }

    const id = randomUUID();
    const passwordHash = await bcrypt.hash(body.password, 10);
    db.prepare(
      'INSERT INTO users (id, phone, password_hash, nickname) VALUES (?, ?, ?, ?)'
    ).run(id, body.phone, passwordHash, body.nickname || `用户${body.phone.slice(-4)}`);

    db.prepare('INSERT INTO memberships (id, user_id, tier) VALUES (?, ?, ?)').run(
      randomUUID(), id, 'free'
    );

    const token = await reply.jwtSign({ userId: id, phone: body.phone });
    return {
      code: 200, message: '注册成功',
      data: { token, user: { id, phone: body.phone, nickname: body.nickname || `用户${body.phone.slice(-4)}` } },
    };
  });

  fastify.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body);
    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(body.phone) as any;
    if (!user) return reply.status(401).send({ code: 401, message: '手机号或密码错误' });

    const valid = await bcrypt.compare(body.password, user.password_hash);
    if (!valid) return reply.status(401).send({ code: 401, message: '手机号或密码错误' });

    db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
    const token = await reply.jwtSign({ userId: user.id, phone: user.phone });

    return {
      code: 200, message: '登录成功',
      data: { token, user: { id: user.id, phone: user.phone, nickname: user.nickname } },
    };
  });
}
