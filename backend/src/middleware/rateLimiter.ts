import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface RateLimitOptions {
  windowMs: number; // 时间窗口（毫秒）
  max: number; // 最大请求数
  message?: string; // 自定义错误消息
  skipSuccessfulRequests?: boolean; // 是否跳过成功的请求
  skipFailedRequests?: boolean; // 是否跳过失败的请求
}

interface RequestRecord {
  count: number;
  resetTime: number;
}

/**
 * 简单的内存速率限制器
 */
export class RateLimiter {
  private requests: Map<string, RequestRecord> = new Map();
  private options: RateLimitOptions;

  constructor(options: RateLimitOptions) {
    this.options = {
      message: '请求过于频繁，请稍后再试',
      skipSuccessfulRequests: false,
      skipFailedRequests: false,
      ...options
    };

    // 定期清理过期的请求记录
    setInterval(() => {
      this.cleanup();
    }, this.options.windowMs);
  }

  /**
   * 中间件函数
   */
  public middleware = (req: Request, res: Response, next: NextFunction): void => {
    const key = this.getKey(req);
    const now = Date.now();
    
    // 获取或创建请求记录
    let record = this.requests.get(key);
    
    if (!record || now > record.resetTime) {
      // 创建新记录或重置过期记录
      record = {
        count: 1,
        resetTime: now + this.options.windowMs
      };
      this.requests.set(key, record);
      
      logger.debug('Rate limit: new record created', { key, count: 1, resetTime: record.resetTime });
    } else {
      // 增加请求计数
      record.count++;
      
      logger.debug('Rate limit: request count increased', { key, count: record.count, max: this.options.max });
    }

    // 检查是否超过限制
    if (record.count > this.options.max) {
      const resetIn = Math.ceil((record.resetTime - now) / 1000);
      
      logger.warn('Rate limit exceeded', {
        key,
        count: record.count,
        max: this.options.max,
        resetIn,
        ip: req.ip,
        path: req.path
      });

      res.status(429).json({
        success: false,
        error: this.options.message,
        retryAfter: resetIn
      });
      return;
    }

    // 继续处理请求
    next();
  };

  /**
   * 生成请求键
   */
  private getKey(req: Request): string {
    // 使用IP地址和路径作为键
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const path = req.path || req.route?.path || 'unknown';
    return `${ip}:${path}`;
  }

  /**
   * 清理过期的请求记录
   */
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, record] of this.requests.entries()) {
      if (now > record.resetTime) {
        this.requests.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.debug('Rate limit: cleaned expired records', { cleaned, total: this.requests.size });
    }
  }

  /**
   * 获取当前统计信息
   */
  public getStats(): { total: number; active: number } {
    const now = Date.now();
    let active = 0;

    for (const record of this.requests.values()) {
      if (now <= record.resetTime) {
        active++;
      }
    }

    return {
      total: this.requests.size,
      active
    };
  }

  /**
   * 清除所有记录
   */
  public clear(): void {
    this.requests.clear();
    logger.info('Rate limit: all records cleared');
  }
}

/**
 * 速率限制中间件工厂函数
 */
export function rateLimiter(options: RateLimitOptions) {
  const limiter = new RateLimiter(options);
  return limiter.middleware;
}

/**
 * 预定义的速率限制器
 */
export const rateLimiters = {
  // 严格限制：每分钟5次请求
  strict: rateLimiter({ windowMs: 60000, max: 5 }),
  
  // 中等限制：每分钟30次请求
  medium: rateLimiter({ windowMs: 60000, max: 30 }),
  
  // 宽松限制：每分钟100次请求
  loose: rateLimiter({ windowMs: 60000, max: 100 }),
  
  // 图片上传限制：每分钟10次请求
  imageUpload: rateLimiter({ windowMs: 60000, max: 10 }),
  
  // AI聊天限制：每分钟30次请求
  aiChat: rateLimiter({ windowMs: 60000, max: 30 }),
  
  // 状态查询限制：每分钟60次请求
  statusQuery: rateLimiter({ windowMs: 60000, max: 60 })
};

export default RateLimiter;