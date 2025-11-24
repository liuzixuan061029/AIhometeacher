import { Router } from 'express';
import { AIController } from '../controllers/aiController';
import { rateLimiter } from '../middleware/rateLimiter';
import { validateRequest } from '../middleware/validation';

const router = Router();
const aiController = new AIController();

// 聊天接口
router.post('/chat', 
  rateLimiter({ windowMs: 60000, max: 30 }), // 每分钟30次请求
  validateRequest({
    body: {
      messages: { type: 'array', required: true, minLength: 1 },
      'messages.*.role': { type: 'string', required: true },
      'messages.*.content': { type: 'string', required: true },
      options: { type: 'object', optional: true },
      'options.temperature': { type: 'number', min: 0, max: 2, optional: true },
      'options.maxTokens': { type: 'number', min: 1, max: 8000, optional: true },
      'options.priority': { type: 'string', enum: ['speed', 'quality', 'balanced'], optional: true },
      'options.provider': { type: 'string', enum: ['deepseek', 'local', 'auto'], optional: true }
    }
  }),
  aiController.chat.bind(aiController)
);

// 简单聊天接口（用于快速测试）
router.post('/simple-chat',
  rateLimiter({ windowMs: 60000, max: 20 }), // 每分钟20次请求
  validateRequest({
    body: {
      message: { type: 'string', required: true, minLength: 1 },
      provider: { type: 'string', enum: ['deepseek', 'local', 'auto'], optional: true }
    }
  }),
  aiController.simpleChat.bind(aiController)
);

// 图片分析接口
router.post('/analyze-image',
  rateLimiter({ windowMs: 60000, max: 10 }), // 每分钟10次请求（图片处理较重）
  validateRequest({
    body: {
      imageData: { type: 'string', required: true, minLength: 1 },
      prompt: { type: 'string', optional: true, minLength: 1 },
      options: { type: 'object', optional: true },
      'options.temperature': { type: 'number', min: 0, max: 2, optional: true },
      'options.maxTokens': { type: 'number', min: 1, max: 8000, optional: true },
      'options.priority': { type: 'string', enum: ['speed', 'quality', 'balanced'], optional: true },
      'options.provider': { type: 'string', enum: ['deepseek', 'local', 'auto'], optional: true }
    }
  }),
  aiController.analyzeImage.bind(aiController)
);

// 获取所有AI服务状态
router.get('/status',
  rateLimiter({ windowMs: 60000, max: 60 }), // 每分钟60次请求
  aiController.getServiceStatus.bind(aiController)
);

// 获取特定AI服务提供商状态
router.get('/status/:provider',
  rateLimiter({ windowMs: 60000, max: 60 }), // 每分钟60次请求
  validateRequest({
    params: {
      provider: { type: 'string', required: true, enum: ['deepseek', 'local'] }
    }
  }),
  aiController.getProviderStatus.bind(aiController)
);

// 刷新AI服务状态
router.post('/status/refresh',
  rateLimiter({ windowMs: 60000, max: 5 }), // 每分钟5次请求
  aiController.refreshServiceStatus.bind(aiController)
);

// 清除响应缓存
router.delete('/cache',
  rateLimiter({ windowMs: 60000, max: 5 }), // 每分钟5次请求
  aiController.clearCache.bind(aiController)
);

// 获取缓存统计信息
router.get('/cache/stats',
  rateLimiter({ windowMs: 60000, max: 30 }), // 每分钟30次请求
  aiController.getCacheStats.bind(aiController)
);

export default router;