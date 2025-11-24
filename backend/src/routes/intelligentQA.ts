import { Router, Request, Response } from 'express';
import { intelligentAnswerService, AnswerGenerationOptions } from '../services/intelligentAnswerService';
import { logger } from '../utils/logger';

const router = Router();

/**
 * 生成个性化智能回答
 */
router.post('/answer', async (req: Request, res: Response): Promise<void> => {
  try {
    const { question, options } = req.body;

    if (!question || typeof question !== 'string') {
      res.status(400).json({
        success: false,
        error: '问题内容不能为空'
      });
      return;
    }

    // 验证选项参数
    const validOptions: AnswerGenerationOptions = {};
    
    if (options?.userLevel && ['beginner', 'intermediate', 'advanced'].includes(options.userLevel)) {
      validOptions.userLevel = options.userLevel;
    }
    
    if (options?.preferredTone && ['friendly', 'professional', 'encouraging', 'strict'].includes(options.preferredTone)) {
      validOptions.preferredTone = options.preferredTone;
    }
    
    if (typeof options?.includeExamples === 'boolean') {
      validOptions.includeExamples = options.includeExamples;
    }
    
    if (typeof options?.includeAnalogies === 'boolean') {
      validOptions.includeAnalogies = options.includeAnalogies;
    }
    
    if (typeof options?.includeLearningPath === 'boolean') {
      validOptions.includeLearningPath = options.includeLearningPath;
    }
    
    if (typeof options?.maxLength === 'number' && options.maxLength > 0 && options.maxLength <= 2000) {
      validOptions.maxLength = options.maxLength;
    }
    
    if (options?.language && ['zh', 'en'].includes(options.language)) {
      validOptions.language = options.language;
    }

    // 生成个性化回答
    const answer = await intelligentAnswerService.generatePersonalizedAnswer(question, validOptions);

    logger.info('Intelligent answer generated', {
      questionId: answer.id,
      questionLength: question.length,
      userLevel: validOptions.userLevel,
      preferredTone: validOptions.preferredTone,
      confidence: answer.confidence,
      responseTime: answer.metadata.responseTime,
      subject: answer.metadata.subject,
      timestamp: answer.timestamp.toISOString()
    });

    res.json({
      success: true,
      data: answer
    });
  } catch (error) {
    logger.error('Failed to generate intelligent answer', {
      error: error instanceof Error ? error.message : 'Unknown error',
      question: req.body.question,
      options: req.body.options,
      timestamp: new Date().toISOString()
    });

    res.status(500).json({
      success: false,
      error: '生成智能回答时发生错误，请稍后重试'
    });
  }
});

/**
 * 获取支持的选项配置
 */
router.get('/options', async (req: Request, res: Response): Promise<void> => {
  try {
    const options = {
      userLevels: [
        { value: 'beginner', label: '初学者', description: '适合刚开始学习的用户' },
        { value: 'intermediate', label: '中级', description: '适合有一定基础的用户' },
        { value: 'advanced', label: '高级', description: '适合有深入理解的用户' }
      ],
      preferredTones: [
        { value: 'friendly', label: '友好', description: '温和友善的交流方式' },
        { value: 'professional', label: '专业', description: '严谨专业的学术风格' },
        { value: 'encouraging', label: '鼓励', description: '积极鼓励的学习氛围' },
        { value: 'strict', label: '严格', description: '严格要求的学习指导' }
      ],
      booleanOptions: [
        { key: 'includeExamples', label: '包含例子', description: '在回答中提供具体例子' },
        { key: 'includeAnalogies', label: '包含比喻', description: '使用生动的比喻帮助理解' },
        { key: 'includeLearningPath', label: '包含学习路径', description: '提供相关的学习建议' }
      ],
      languages: [
        { value: 'zh', label: '中文', description: '使用中文回答' },
        { value: 'en', label: 'English', description: 'Use English for responses' }
      ],
      maxLength: {
        min: 100,
        max: 2000,
        default: 500,
        description: '回答的最大长度（字符数）'
      }
    };

    res.json({
      success: true,
      data: options
    });
  } catch (error) {
    logger.error('Failed to get intelligent QA options', {
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });

    res.status(500).json({
      success: false,
      error: '获取选项配置时发生错误'
    });
  }
});

/**
 * 分析问题（不生成回答）
 */
router.post('/analyze', async (req: Request, res: Response): Promise<void> => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== 'string') {
      res.status(400).json({
        success: false,
        error: '问题内容不能为空'
      });
      return;
    }

    // 导入问题分析服务
    const { questionAnalysisService } = await import('../services/questionAnalysisService');
    
    const analysisResult = await questionAnalysisService.analyzeQuestion(question);

    if (!analysisResult.success) {
      res.status(500).json({
        success: false,
        error: analysisResult.error || '问题分析失败'
      });
      return;
    }

    logger.info('Question analysis completed', {
      analysisId: analysisResult.analysis?.id,
      intent: analysisResult.analysis?.intent,
      subject: analysisResult.analysis?.subject,
      confidence: analysisResult.analysis?.confidence,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: analysisResult.analysis
    });
  } catch (error) {
    logger.error('Failed to analyze question', {
      error: error instanceof Error ? error.message : 'Unknown error',
      question: req.body.question,
      timestamp: new Date().toISOString()
    });

    res.status(500).json({
      success: false,
      error: '分析问题时发生错误，请稍后重试'
    });
  }
});

/**
 * 搜索相关知识
 */
router.post('/knowledge', async (req: Request, res: Response): Promise<void> => {
  try {
    const { query, subject } = req.body;

    if (!query || typeof query !== 'string') {
      res.status(400).json({
        success: false,
        error: '搜索关键词不能为空'
      });
      return;
    }

    // 导入知识图谱服务
    const { knowledgeGraphService } = await import('../services/knowledgeGraphService');
    
    const searchResult = await knowledgeGraphService.searchKnowledge(query, subject);

    logger.info('Knowledge search completed', {
      query,
      subject,
      nodesFound: searchResult.nodes.length,
      relationsFound: searchResult.relations.length,
      confidence: searchResult.confidence,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      data: searchResult
    });
  } catch (error) {
    logger.error('Failed to search knowledge', {
      error: error instanceof Error ? error.message : 'Unknown error',
      query: req.body.query,
      subject: req.body.subject,
      timestamp: new Date().toISOString()
    });

    res.status(500).json({
      success: false,
      error: '搜索知识时发生错误，请稍后重试'
    });
  }
});

export default router;