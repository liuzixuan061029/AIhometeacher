import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

// 自定义错误类
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public code?: string;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 验证错误类
export class ValidationError extends AppError {
  public details: Record<string, string[]>;

  constructor(message: string, details: Record<string, string[]> = {}) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

// 认证错误类
export class AuthenticationError extends AppError {
  constructor(message: string = '认证失败') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

// 授权错误类
export class AuthorizationError extends AppError {
  constructor(message: string = '权限不足') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

// 资源未找到错误类
export class NotFoundError extends AppError {
  constructor(message: string = '资源未找到') {
    super(message, 404, 'NOT_FOUND_ERROR');
  }
}

// 冲突错误类
export class ConflictError extends AppError {
  constructor(message: string = '资源冲突') {
    super(message, 409, 'CONFLICT_ERROR');
  }
}

// 速率限制错误类
export class RateLimitError extends AppError {
  constructor(message: string = '请求过于频繁') {
    super(message, 429, 'RATE_LIMIT_ERROR');
  }
}

// 错误处理中间件
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = '服务器内部错误';
  let code = 'INTERNAL_SERVER_ERROR';
  let details: Record<string, any> = {};

  // 处理自定义错误
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    code = error.code || 'APP_ERROR';

    if (error instanceof ValidationError) {
      details.errors = error.details;
    }
  }
  // 处理Mongoose验证错误
  else if (error.name === 'ValidationError') {
    statusCode = 400;
    code = 'MONGOOSE_VALIDATION_ERROR';
    message = '数据验证失败';
    
    const mongooseErrors: Record<string, string[]> = {};
    if ('errors' in error) {
      const errors = error as any;
      Object.keys(errors.errors).forEach((key) => {
        mongooseErrors[key] = [errors.errors[key].message];
      });
    }
    details.errors = mongooseErrors;
  }
  // 处理Mongoose重复键错误
  else if (error.name === 'MongoServerError' && (error as any).code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY_ERROR';
    message = '数据已存在';
    
    const duplicateKey = (error as any).keyValue;
    details.duplicateFields = Object.keys(duplicateKey);
  }
  // 处理JWT错误
  else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = '无效的访问令牌';
  }
  else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = '访问令牌已过期';
  }
  // 处理语法错误
  else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = 400;
    code = 'SYNTAX_ERROR';
    message = '请求数据格式错误';
  }
  // 处理类型转换错误
  else if (error.name === 'CastError') {
    statusCode = 400;
    code = 'CAST_ERROR';
    message = '数据类型错误';
  }

  // 记录错误日志
  const errorLog = {
    message: error.message,
    stack: error.stack,
    statusCode,
    code,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    body: req.body,
    params: req.params,
    query: req.query,
    user: (req as any).user?.id,
    timestamp: new Date().toISOString()
  };

  if (statusCode >= 500) {
    logger.error('Server Error:', errorLog);
  } else {
    logger.warn('Client Error:', errorLog);
  }

  // 构建响应
  const response: any = {
    success: false,
    error: message,
    code,
    timestamp: new Date().toISOString()
  };

  // 在开发环境中包含更多错误信息
  if (process.env.NODE_ENV === 'development') {
    response.stack = error.stack;
    response.details = details;
  } else {
    // 在生产环境中只包含必要的错误详情
    if (Object.keys(details).length > 0) {
      response.details = details;
    }
  }

  res.status(statusCode).json(response);
};

// 异步错误处理包装器
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 404处理中间件
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new NotFoundError(`路由 ${req.originalUrl} 未找到`);
  next(error);
};

// 开发环境错误处理
export const developmentErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = (error as any).statusCode || 500;
  const message = error.message || '服务器内部错误';

  res.status(statusCode).json({
    success: false,
    error: message,
    stack: error.stack,
    code: (error as any).code || 'UNKNOWN_ERROR',
    timestamp: new Date().toISOString()
  });
};

// 生产环境错误处理
export const productionErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = (error as any).statusCode || 500;
  const isOperational = (error as any).isOperational || false;

  if (isOperational) {
    // 可操作的错误，发送给客户端
    res.status(statusCode).json({
      success: false,
      error: error.message,
      code: (error as any).code || 'OPERATIONAL_ERROR',
      timestamp: new Date().toISOString()
    });
  } else {
    // 编程错误，不泄露错误详情
    logger.error('Programming Error:', {
      message: error.message,
      stack: error.stack,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(500).json({
      success: false,
      error: '服务器内部错误',
      code: 'INTERNAL_SERVER_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};

// 根据环境选择错误处理器
export const getErrorHandler = () => {
  return process.env.NODE_ENV === 'development' 
    ? developmentErrorHandler 
    : productionErrorHandler;
};