import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';
import { config, validateConfig } from './config';
import { deepseekService } from './services/deepseekService';

// 路由导入
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import qaRoutes from './routes/qa';
import studyPlanRoutes from './routes/studyPlan';
import analyticsRoutes from './routes/analytics';
import uploadRoutes from './routes/upload';
import deepseekRoutes from './routes/deepseek';
import localAIRoutes from './routes/localAI';
import aiRoutes from './routes/ai';
import openspecRoutes from './routes/openspec';
import chatRoutes from './routes/chat';
import intelligentQARoutes from './routes/intelligentQA';

// WebSocket 处理器导入
import { chatService } from './services/chatService';

// 加载环境变量
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const PORT = process.env.PORT || 8000;

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"],
    },
  },
}));

// CORS 配置
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 压缩响应
app.use(compression());

// 请求体解析
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 请求速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 15分钟内最多100个请求
  message: {
    error: '请求过于频繁，请稍后再试'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// 请求日志
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// 健康检查端点
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/user', authMiddleware, userRoutes);
app.use('/api/qa', qaRoutes); // DeepSeek API路由不需要认证
app.use('/api/deepseek', deepseekRoutes); // DeepSeek API路由不需要认证
app.use('/api/local-ai', localAIRoutes); // 本地AI路由不需要认证
app.use('/api/ai', aiRoutes); // 新的统一AI路由不需要认证
app.use('/api/openspec', openspecRoutes); // OpenSpec路由不需要认证
app.use('/api/chat', chatRoutes); // 聊天路由不需要认证
app.use('/api/intelligent-qa', intelligentQARoutes); // 智能问答路由不需要认证
app.use('/api/study-plan', authMiddleware, studyPlanRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/upload', authMiddleware, uploadRoutes);

// 静态文件服务 - 提供前端HTML文件
app.use(express.static('.'));

// 初始化聊天服务
// const chatService = initializeChatService(io);

// WebSocket 连接处理
io.on('connection', (socket) => {
  logger.info(`WebSocket client connected: ${socket.id}`);
});

// 定期广播在线统计
// setInterval(() => {
//   const stats = chatService.getOnlineStats();
//   io.emit('stats:online', stats);
// }, 30000); // 每30秒更新一次

// 404 处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: '请求的资源不存在'
  });
});

// 错误处理中间件
app.use(errorHandler);

// 优雅关闭处理
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

// 未捕获的异常处理
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// 启动服务器
async function startServer() {
  try {
    // 验证配置
    validateConfig();
    
    // 连接数据库
    await connectDatabase();
    logger.info('Database connected successfully');

    // 连接Redis
    await connectRedis();
    logger.info('Redis connected successfully');

    // 检查AI服务健康状态
    logger.info('Checking AI services health...');
    await deepseekService.checkHealth();

    // 启动服务器
    server.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`WebSocket server ready`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// 启动应用
startServer();

export { app, io };