import { Router } from 'express';
import { LocalAIController } from '../controllers/localAIController';

const router = Router();
const localAIController = new LocalAIController();

// 本地AI聊天接口
router.post('/chat', localAIController.chat);

// 本地AI图片分析接口
router.post('/analyze-image', localAIController.analyzeImage);

// 本地AI状态检查接口
router.get('/status', localAIController.status);

export default router;