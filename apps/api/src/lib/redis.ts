import Redis from 'ioredis';
import { config } from '../config/index.js';

// Simple in-memory fallback when Redis is not available
class MemoryRedis {
  private store = new Map<string, string>();
  private expirations = new Map<string, number>();

  async get(key: string): Promise<string | null> {
    const exp = this.expirations.get(key);
    if (exp && Date.now() > exp) {
      this.store.delete(key);
      this.expirations.delete(key);
      return null;
    }
    return this.store.get(key) || null;
  }

  async set(key: string, value: string, ...args: (string | number)[]): Promise<void> {
    this.store.set(key, value);
    const ttlIdx = args.indexOf('EX');
    if (ttlIdx !== -1 && args[ttlIdx + 1]) {
      this.expirations.set(key, Date.now() + Number(args[ttlIdx + 1]) * 1000);
    }
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
    this.expirations.delete(key);
  }
}

let redisClient: Redis | MemoryRedis;

try {
  redisClient = new Redis(config.redisUrl, {
    retryStrategy: (times) => {
      if (times > 3) return null;
      return Math.min(times * 50, 2000);
    },
    lazyConnect: true,
    connectTimeout: 2000,
  });
  await (redisClient as Redis).connect().catch(() => {
    console.log('Redis not available, using in-memory fallback');
    redisClient = new MemoryRedis();
  });
} catch {
  console.log('Redis not available, using in-memory fallback');
  redisClient = new MemoryRedis();
}

export const redis = redisClient;
