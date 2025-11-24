import { Router } from 'express';
import DeepSeekController from '../controllers/deepseekController';

const router = Router();

/**
 * DeepSeek API路由
 */

// 聊天接口
router.post('/chat', DeepSeekController.chat);

// 图片分析接口
router.post('/analyze-image', DeepSeekController.analyzeImage);

// API状态检查接口
router.get('/status', DeepSeekController.checkStatus);

export default router;