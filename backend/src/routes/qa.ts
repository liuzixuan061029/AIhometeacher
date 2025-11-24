import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler } from '../middleware/errorHandler';
import { qaController } from '../controllers/qaController';

const router = Router();

// DeepSeek API相关路由
router.post('/deepseek/chat', [
  body('message').notEmpty().withMessage('消息不能为空'),
  body('context').optional().isString().withMessage('上下文必须是字符串'),
  body('personality').optional().isString().withMessage('性格类型必须是字符串')
], qaController.deepseekChat);

router.post('/deepseek/analyze-image', [
  body('image').notEmpty().withMessage('图片不能为空'),
  body('question').optional().isString().withMessage('问题必须是字符串')
], qaController.deepseekAnalyzeImage);

router.get('/deepseek/status', qaController.deepseekStatus);

// 提问接口
router.post('/ask', [
  body('question').notEmpty().withMessage('问题不能为空'),
  body('subject').optional().isString().withMessage('学科必须是字符串'),
  body('topic').optional().isString().withMessage('主题必须是字符串'),
  body('difficulty').optional().isIn(['easy', 'medium', 'hard']).withMessage('难度必须是easy、medium或hard'),
  body('type').optional().isIn(['text', 'image', 'voice']).withMessage('类型必须是text、image或voice')
], qaController.askQuestion);

// 获取引导式问题
router.post('/guided-questions', [
  body('question').notEmpty().withMessage('问题不能为空'),
  body('userAnswer').optional().isString().withMessage('用户回答必须是字符串')
], qaController.getGuidedQuestions);

// 分析知识点空缺
router.post('/analyze-gaps', [
  body('question').notEmpty().withMessage('问题不能为空'),
  body('answer').notEmpty().withMessage('回答不能为空'),
  body('subject').optional().isString().withMessage('学科必须是字符串')
], qaController.analyzeKnowledgeGaps);

// 获取解题步骤
router.post('/solution-steps', [
  body('question').notEmpty().withMessage('问题不能为空'),
  body('subject').optional().isString().withMessage('学科必须是字符串')
], qaController.getSolutionSteps);

// 提交反馈
router.post('/feedback', [
  body('questionId').notEmpty().withMessage('问题ID不能为空'),
  body('answerId').notEmpty().withMessage('回答ID不能为空'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('评分必须是1-5的整数'),
  body('feedback').optional().isString().withMessage('反馈必须是字符串'),
  body('improvements').optional().isString().withMessage('改进建议必须是字符串')
], qaController.submitFeedback);

// 获取问答历史
router.get('/history', qaController.getHistory);

// 删除问答记录
router.delete('/:id', qaController.deleteRecord);

export default router;