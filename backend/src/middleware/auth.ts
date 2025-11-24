import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../../../shared/types';
import { logger } from '../utils/logger';

// 扩展Request接口以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface JwtPayload {
  userId: string;
  email: string;
  username: string;
  iat?: number;
  exp?: number;
}

// 生成JWT令牌
export const generateToken = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string => {
  try {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
  } catch (error) {
    logger.error('Error generating JWT token:', error);
    throw new Error('Failed to generate token');
  }
};

// 验证JWT令牌
export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch (error) {
    logger.error('Error verifying JWT token:', error);
    throw new Error('Invalid token');
  }
};

// 认证中间件
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: '访问令牌缺失或格式错误'
      });
      return;
    }

    const token = authHeader.substring(7); // 移除 'Bearer ' 前缀
    
    if (!token) {
      res.status(401).json({
        success: false,
        error: '访问令牌缺失'
      });
      return;
    }

    // 验证令牌
    const decoded = verifyToken(token);
    
    // 这里应该从数据库获取用户信息
    // 暂时使用解码的信息，实际项目中应该查询数据库
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      username: decoded.username,
      profile: {
        firstName: '',
        lastName: '',
        interests: [],
        goals: []
      },
      learningPreferences: {
        preferredSubjects: [],
        learningStyle: 'visual',
        difficultyLevel: 'beginner',
        studyTimePreference: 'morning',
        sessionDuration: 60,
        breakInterval: 25
      },
      aiCharacter: {
        name: 'AI Teacher',
        personality: 'friendly',
        appearance: {
          avatar: 'default',
          theme: 'light'
        }
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    logger.info(`User authenticated: ${req.user.id}`);
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        error: '无效的访问令牌'
      });
    } else if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: '访问令牌已过期'
      });
    } else {
      res.status(500).json({
        success: false,
        error: '认证过程中发生错误'
      });
    }
  }
};

// 可选认证中间件（用户可能已登录也可能未登录）
export const optionalAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      if (token) {
        try {
          const decoded = verifyToken(token);
          req.user = {
            id: decoded.userId,
            email: decoded.email,
            username: decoded.username,
            profile: {
              firstName: '',
              lastName: '',
              interests: [],
              goals: []
            },
            learningPreferences: {
              preferredSubjects: [],
              learningStyle: 'visual',
              difficultyLevel: 'beginner',
              studyTimePreference: 'morning',
              sessionDuration: 60,
              breakInterval: 25
            },
            aiCharacter: {
              name: 'AI Teacher',
              personality: 'friendly',
              appearance: {
                avatar: 'default',
                theme: 'light'
              }
            },
            createdAt: new Date(),
            updatedAt: new Date()
          };
          logger.info(`User optionally authenticated: ${req.user.id}`);
        } catch (error) {
          // 令牌无效，但不阻止请求继续
          logger.warn('Optional authentication failed:', error);
        }
      }
    }
    
    next();
  } catch (error) {
    logger.error('Optional authentication error:', error);
    next(); // 即使出错也继续执行
  }
};

// 角色检查中间件（扩展功能）
export const roleCheckMiddleware = (requiredRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: '需要认证'
      });
      return;
    }

    // 这里假设用户有roles字段，实际实现需要根据用户模型调整
    const userRoles = (req.user as any).roles || [];
    
    const hasRequiredRole = requiredRoles.some(role => userRoles.includes(role));
    
    if (!hasRequiredRole) {
      res.status(403).json({
        success: false,
        error: '权限不足'
      });
      return;
    }

    next();
  };
};

// 刷新令牌中间件
export const refreshTokenMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: '刷新令牌缺失'
      });
      return;
    }

    // 这里应该验证刷新令牌的有效性
    // 实际实现中，刷新令牌应该存储在Redis或数据库中
    
    const decoded = verifyToken(refreshToken);
    
    // 生成新的访问令牌
    const newAccessToken = generateToken({
      userId: decoded.userId,
      email: decoded.email,
      username: decoded.username
    });

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        expiresIn: JWT_EXPIRES_IN
      }
    });
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(401).json({
      success: false,
      error: '刷新令牌无效或已过期'
    });
  }
};