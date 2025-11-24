import { Request, Response } from 'express';
import { aiService } from '../services/aiService';
import { deepseekService } from '../services/deepseekService';
import { logger } from '../utils/logger';
import { asyncHandler } from '../middleware/errorHandler';
import { Question, Answer } from '../../../shared/types';

// 问题解答控制器
export class QAController {
  // 提问接口
  askQuestion = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { question, subject, topic, difficulty, type, character, attachments } = req.body;
    const userId = (req as any).user?.id;

    // 支持两种格式：1) 字符串格式 2) 对象格式
    let questionContent = '';
    let questionObj: Question;

    if (typeof question === 'string') {
      questionContent = question.trim();
      questionObj = {
        id: `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: userId || 'anonymous',
        content: questionContent,
        type: type || 'text',
        subject: subject || 'general',
        topic: topic,
        difficulty: difficulty || 'medium',
        timestamp: new Date()
      };
    } else if (question && typeof question === 'object' && question.content) {
      questionContent = question.content.trim();
      questionObj = {
        ...question,
        id: question.id || `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: userId || 'anonymous',
        content: questionContent,
        type: question.type || type || 'text',
        subject: question.subject || subject || 'general',
        topic: question.topic || topic,
        difficulty: question.difficulty || difficulty || 'medium',
        timestamp: question.timestamp || new Date()
      };
    } else {
      res.status(400).json({
        success: false,
        error: '问题格式不正确，需要提供content字段或字符串格式的问题'
      });
      return;
    }

    if (!questionContent || questionContent.length === 0) {
      res.status(400).json({
        success: false,
        error: '问题不能为空'
      });
      return;
    }

    try {
      // 生成AI回答，传入角色和附件信息
      const answer = await aiService.generateAnswer(questionObj, character, attachments);

      // 记录问答日志
      logger.info(`Question answered for user ${userId}`, {
        questionId: questionObj.id,
        subject: questionObj.subject,
        topic: questionObj.topic,
        character: character,
        hasAttachments: attachments && attachments.length > 0,
        responseTime: Date.now()
      });

      res.json({
        success: true,
        data: {
          question: questionObj,
          answer: {
            ...answer,
            responseTime: Date.now() - questionObj.timestamp.getTime()
          }
        }
      });
    } catch (error) {
      logger.error('Error answering question:', error);
      res.status(500).json({
        success: false,
        error: '回答问题时发生错误'
      });
    }
  });

  // 获取引导式问题
  getGuidedQuestions = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { question, userAnswer } = req.body;
    const userId = (req as any).user?.id;

    if (!question || question.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: '问题不能为空'
      });
      return;
    }

    try {
      const guidedQuestions = await aiService.generateGuidedQuestions(
        question.trim(),
        userAnswer?.trim()
      );

      logger.info(`Guided questions generated for user ${userId}`, {
        questionLength: question.length,
        questionCount: guidedQuestions.length
      });

      res.json({
        success: true,
        data: {
          guidedQuestions,
          originalQuestion: question
        }
      });
    } catch (error) {
      logger.error('Error generating guided questions:', error);
      res.status(500).json({
        success: false,
        error: '生成引导问题时发生错误'
      });
    }
  });

  // 分析知识点空缺
  analyzeKnowledgeGaps = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { question, answer, subject } = req.body;
    const userId = (req as any).user?.id;

    if (!question || !answer) {
      res.status(400).json({
        success: false,
        error: '问题和回答都不能为空'
      });
      return;
    }

    try {
      const knowledgeGaps = await aiService.analyzeKnowledgeGaps(
        question.trim(),
        answer.trim(),
        subject || 'general'
      );

      logger.info(`Knowledge gaps analyzed for user ${userId}`, {
        questionLength: question.length,
        answerLength: answer.length,
        gapCount: knowledgeGaps.length
      });

      res.json({
        success: true,
        data: {
          knowledgeGaps,
          question,
          answer,
          subject
        }
      });
    } catch (error) {
      logger.error('Error analyzing knowledge gaps:', error);
      res.status(500).json({
        success: false,
        error: '分析知识点空缺时发生错误'
      });
    }
  });

  // 获取解题步骤
  getSolutionSteps = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { question, subject } = req.body;
    const userId = (req as any).user?.id;

    if (!question || question.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: '问题不能为空'
      });
      return;
    }

    try {
      const steps = await aiService.generateSolutionSteps(
        question.trim(),
        subject || 'general'
      );

      logger.info(`Solution steps generated for user ${userId}`, {
        questionLength: question.length,
        stepCount: steps.length
      });

      res.json({
        success: true,
        data: {
          steps,
          question,
          subject
        }
      });
    } catch (error) {
      logger.error('Error generating solution steps:', error);
      res.status(500).json({
        success: false,
        error: '生成解题步骤时发生错误'
      });
    }
  });

  // 提交反馈
  submitFeedback = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { questionId, answerId, rating, feedback, improvements } = req.body;
    const userId = (req as any).user?.id;

    if (!questionId || !answerId || !rating) {
      res.status(400).json({
        success: false,
        error: '问题ID、回答ID和评分都不能为空'
      });
      return;
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json({
        success: false,
        error: '评分必须在1-5之间'
      });
      return;
    }

    try {
      // TODO: 保存反馈到数据库
      const feedbackData = {
        userId,
        questionId,
        answerId,
        rating: parseInt(rating),
        feedback: feedback?.trim() || '',
        improvements: improvements?.trim() || '',
        timestamp: new Date()
      };

      logger.info(`Feedback submitted by user ${userId}`, {
        questionId,
        answerId,
        rating,
        hasFeedback: !!feedback,
        hasImprovements: !!improvements
      });

      res.json({
        success: true,
        message: '反馈提交成功',
        data: feedbackData
      });
    } catch (error) {
      logger.error('Error submitting feedback:', error);
      res.status(500).json({
        success: false,
        error: '提交反馈时发生错误'
      });
    }
  });

  // 获取问答历史
  getHistory = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;
    const { page = 1, limit = 10, subject, startDate, endDate } = req.query;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: '需要登录才能查看历史记录'
      });
      return;
    }

    try {
      // TODO: 从数据库获取历史记录
      const mockHistory = {
        questions: [
          {
            id: '1',
            content: '什么是微积分？',
            type: 'text',
            subject: '数学',
            topic: '微积分',
            difficulty: 'beginner',
            timestamp: new Date(Date.now() - 86400000).toISOString(),
            answer: {
              id: 'answer_1',
              content: '微积分是数学的一个分支...',
              explanation: '微积分主要研究函数的变化率...',
              confidence: 0.95
            },
            satisfaction: 4
          },
          {
            id: '2',
            content: '如何求解二次方程？',
            type: 'text',
            subject: '数学',
            topic: '代数',
            difficulty: 'intermediate',
            timestamp: new Date(Date.now() - 172800000).toISOString(),
            answer: {
              id: 'answer_2',
              content: '二次方程可以通过公式法求解...',
              explanation: '标准形式的二次方程 ax²+bx+c=0...',
              confidence: 0.92
            },
            satisfaction: 5
          }
        ],
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: 2,
          totalPages: 1
        }
      };

      logger.info(`History retrieved for user ${userId}`, {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        subject,
        count: mockHistory.questions.length
      });

      res.json({
        success: true,
        data: mockHistory
      });
    } catch (error) {
      logger.error('Error retrieving history:', error);
      res.status(500).json({
        success: false,
        error: '获取历史记录时发生错误'
      });
    }
  });

  // 删除问答记录
  deleteRecord = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: '需要登录才能删除记录'
      });
      return;
    }

    try {
      // TODO: 从数据库删除记录
      logger.info(`Question record deleted by user ${userId}`, {
        questionId: id
      });

      res.json({
        success: true,
        message: '记录删除成功'
      });
    } catch (error) {
      logger.error('Error deleting record:', error);
      res.status(500).json({
        success: false,
        error: '删除记录时发生错误'
      });
    }
  });

  // DeepSeek API相关方法
  deepseekChat = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { message, context, personality } = req.body;
    const userId = (req as any).user?.id;

    if (!message || message.trim().length === 0) {
      res.status(400).json({
        success: false,
        error: '消息不能为空'
      });
      return;
    }

    try {
      // 构建个性化上下文
      let personalizedContext = context || '';
      if (personality) {
        const personalityPrompts = {
          professional: '请以专业严谨的语调回答',
          friendly: '请以亲切耐心的语调回答',
          strict: '请以严格要求的语调回答',
          creative: '请以创新启发的语调回答'
        };
        personalizedContext += `\n${personalityPrompts[personality] || ''}`;
      }

      const messages = [{ role: 'user' as const, content: `${personalizedContext}\n\n${message.trim()}` }];
      const response = await deepseekService.chat(messages);

      logger.info(`DeepSeek chat response for user ${userId}`, {
        messageLength: message.length,
        responseLength: response.choices[0]?.message?.content?.length || 0,
        personality
      });

      res.json({
        success: true,
        data: {
          response: response.choices[0]?.message?.content || '',
          source: 'deepseek',
          personality,
          timestamp: new Date()
        }
      });
    } catch (error) {
      logger.error('DeepSeek chat error:', error);
      res.status(500).json({
        success: false,
        error: 'DeepSeek对话时发生错误'
      });
    }
  });

  deepseekAnalyzeImage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { image, question } = req.body;
    const userId = (req as any).user?.id;

    if (!image) {
      res.status(400).json({
        success: false,
        error: '图片不能为空'
      });
      return;
    }

    try {
      // 暂时返回模拟分析结果
      const analysis = `图片分析功能正在开发中，请稍后再试。`;

      logger.info(`DeepSeek image analysis for user ${userId}`, {
        hasQuestion: !!question,
        questionLength: question?.length || 0,
        analysisLength: analysis.length
      });

      res.json({
        success: true,
        data: {
          analysis,
          source: 'deepseek',
          question: question || '图片分析',
          timestamp: new Date()
        }
      });
    } catch (error) {
      logger.error('DeepSeek image analysis error:', error);
      res.status(500).json({
        success: false,
        error: 'DeepSeek图片分析时发生错误'
      });
    }
  });

  deepseekStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    try {
      const status = {
        available: deepseekService.isServiceAvailable(),
        timestamp: new Date()
      };
      
      logger.info('DeepSeek status checked', {
        available: status.available
      });
      
      res.json({
        success: true,
        data: {
          available: status.available,
          timestamp: new Date()
        }
      });
    } catch (error) {
      logger.error('DeepSeek status check error:', error);
      res.status(500).json({
        success: false,
        error: '检查DeepSeek状态时发生错误'
      });
    }
  });
}

export const qaController = new QAController();