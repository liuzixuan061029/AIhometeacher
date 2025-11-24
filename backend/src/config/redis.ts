import { createClient, RedisClientType } from 'redis';
import { logger } from '../utils/logger';

// Redis连接配置
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const REDIS_OPTIONS = {
  socket: {
    connectTimeout: 3000,
    lazyConnect: true,
    retryDelayOnFailover: 100,
    retryDelayOnClusterDown: 300,
    maxRetriesPerRequest: 0,
    reconnect: false,
  },
};

// Redis客户端实例
let redisClient: RedisClientType | null = null;

// 连接到Redis
export const connectRedis = async (): Promise<void> => {
  // 完全跳过Redis连接
  logger.info('Redis connection skipped, continuing without Redis');
  return;
};

// 断开Redis连接
export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redisClient) {
      await redisClient.quit();
      logger.info('Redis disconnected');
    }
  } catch (error) {
    logger.error('Redis disconnection error:', error);
  }
};

// 获取Redis客户端
export const getRedisClient = (): RedisClientType => {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
};

// Redis操作封装类
export class RedisService {
  private client: RedisClientType;

  constructor() {
    this.client = getRedisClient();
  }

  // 设置键值对
  async set(key: string, value: string, expireInSeconds?: number): Promise<void> {
    try {
      if (expireInSeconds) {
        await this.client.setEx(key, expireInSeconds, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (error) {
      logger.error(`Redis SET error for key ${key}:`, error);
      throw error;
    }
  }

  // 获取值
  async get(key: string): Promise<string | null> {
    try {
      const value = await this.client.get(key);
      return value;
    } catch (error) {
      logger.error(`Redis GET error for key ${key}:`, error);
      throw error;
    }
  }

  // 删除键
  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      logger.error(`Redis DEL error for key ${key}:`, error);
      throw error;
    }
  }

  // 检查键是否存在
  async exists(key: string): Promise<boolean> {
    try {
      const exists = await this.client.exists(key);
      return exists === 1;
    } catch (error) {
      logger.error(`Redis EXISTS error for key ${key}:`, error);
      throw error;
    }
  }

  // 设置哈希字段
  async hSet(key: string, field: string, value: string): Promise<void> {
    try {
      await this.client.hSet(key, field, value);
    } catch (error) {
      logger.error(`Redis HSET error for key ${key}, field ${field}:`, error);
      throw error;
    }
  }

  // 获取哈希字段
  async hGet(key: string, field: string): Promise<string | null> {
    try {
      const value = await this.client.hGet(key, field);
      return value || null;
    } catch (error) {
      logger.error(`Redis HGET error for key ${key}, field ${field}:`, error);
      throw error;
    }
  }

  // 获取所有哈希字段
  async hGetAll(key: string): Promise<Record<string, string>> {
    try {
      const hash = await this.client.hGetAll(key);
      return hash as Record<string, string>;
    } catch (error) {
      logger.error(`Redis HGETALL error for key ${key}:`, error);
      throw error;
    }
  }

  // 删除哈希字段
  async hDel(key: string, field: string): Promise<void> {
    try {
      await this.client.hDel(key, field);
    } catch (error) {
      logger.error(`Redis HDEL error for key ${key}, field ${field}:`, error);
      throw error;
    }
  }

  // 增加列表元素
  async lPush(key: string, value: string): Promise<void> {
    try {
      await this.client.lPush(key, value);
    } catch (error) {
      logger.error(`Redis LPUSH error for key ${key}:`, error);
      throw error;
    }
  }

  // 获取列表范围
  async lRange(key: string, start: number, end: number): Promise<string[]> {
    try {
      const range = await this.client.lRange(key, start, end);
      return range as string[];
    } catch (error) {
      logger.error(`Redis LRANGE error for key ${key}:`, error);
      throw error;
    }
  }
}

export { redisClient };