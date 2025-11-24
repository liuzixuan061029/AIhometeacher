import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { AIServiceManager, AIProvider, AIRequestOptions, ImageAnalysisOptions } from '../services/aiServiceManager';

/**
 * AI控制器
 * 统一处理所有AI相关的请求
 */
export class AIController {
  private aiManager: AIServiceManager;

  constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  /**
   * 处理聊天请求
   */
  public async chat(req: Request, res: Response): Promise<void> {
    try {
      const { messages, options } = req.body;

      // 验证请求参数
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({
          success: false,
          error: '消息数组不能为空'
        });
        return;
      }

      // 验证消息格式
      for (const message of messages) {
        if (!message.role || !message.content) {
          res.status(400).json({
            success: false,
            error: '消息必须包含role和content字段'
          });
          return;
        }
      }

      // 设置默认选项
      const aiOptions: AIRequestOptions = {
        temperature: options?.temperature || 0.7,
        maxTokens: options?.maxTokens || 4000,
        stream: options?.stream || false,
        priority: options?.priority || 'balanced',
        fallbackEnabled: options?.fallbackEnabled !== false,
        provider: options?.provider
      };

      logger.info('Processing chat request', {
        messageCount: messages.length,
        options: aiOptions
      });

      // 调用AI服务管理器
      const response = await this.aiManager.chat(messages, aiOptions);

      // 返回响应
      res.json({
        success: response.success,
        content: response.content,
        provider: response.provider,
        responseTime: response.responseTime,
        confidence: response.confidence,
        error: response.error
      });

    } catch (error) {
      logger.error('Chat request error', { error: error as Error, body: req.body });
      
      res.status(500).json({
        success: false,
        error: '处理聊天请求时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 处理图片分析请求
   */
  public async analyzeImage(req: Request, res: Response): Promise<void> {
    try {
      const { imageData, prompt, options } = req.body;

      // 验证请求参数
      if (!imageData) {
        res.status(400).json({
          success: false,
          error: '图片数据不能为空'
        });
        return;
      }

      // 验证base64格式
      if (typeof imageData !== 'string' || !imageData.trim()) {
        res.status(400).json({
          success: false,
          error: '图片数据必须是有效的base64字符串'
        });
        return;
      }

      // 设置默认选项
      const aiOptions: ImageAnalysisOptions = {
        temperature: options?.temperature || 0.7,
        maxTokens: options?.maxTokens || 4000,
        priority: options?.priority || 'balanced',
        fallbackEnabled: options?.fallbackEnabled !== false,
        provider: options?.provider,
        prompt: prompt || '请分析这张图片的内容'
      };

      logger.info('Processing image analysis request', {
        imageDataLength: imageData.length,
        prompt: aiOptions.prompt?.substring(0, 50) + '...',
        options: aiOptions
      });

      // 调用AI服务管理器
      const response = await this.aiManager.analyzeImage(imageData, aiOptions.prompt!, aiOptions);

      // 返回响应
      res.json({
        success: response.success,
        content: response.content,
        provider: response.provider,
        responseTime: response.responseTime,
        confidence: response.confidence,
        error: response.error
      });

    } catch (error) {
      logger.error('Image analysis request error', { error: error as Error, body: req.body });
      
      res.status(500).json({
        success: false,
        error: '处理图片分析请求时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 获取AI服务状态
   */
  public async getServiceStatus(req: Request, res: Response): Promise<void> {
    try {
      const status = this.aiManager.getServiceStatus();
      
      logger.info('Retrieved AI service status', { 
        providerCount: status.length,
        availableProviders: status.filter(s => s.available).length
      });

      res.json({
        success: true,
        status,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Get service status error', { error: error as Error });
      
      res.status(500).json({
        success: false,
        error: '获取服务状态时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 获取特定AI服务提供商的状态
   */
  public async getProviderStatus(req: Request, res: Response): Promise<void> {
    try {
      const { provider } = req.params;

      // 验证提供商
      if (!Object.values(AIProvider).includes(provider as AIProvider)) {
        res.status(400).json({
          success: false,
          error: '无效的AI服务提供商',
          validProviders: Object.values(AIProvider)
        });
        return;
      }

      const status = this.aiManager.getProviderStatus(provider as AIProvider);
      
      if (!status) {
        res.status(404).json({
          success: false,
          error: '未找到指定的AI服务提供商'
        });
        return;
      }

      logger.info('Retrieved provider status', { provider, available: status.available });

      res.json({
        success: true,
        status,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Get provider status error', { error: error as Error, params: req.params });
      
      res.status(500).json({
        success: false,
        error: '获取提供商状态时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 刷新AI服务状态
   */
  public async refreshServiceStatus(req: Request, res: Response): Promise<void> {
    try {
      await this.aiManager.refreshServiceStatus();
      
      logger.info('AI service status refreshed');

      res.json({
        success: true,
        message: 'AI服务状态已刷新',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Refresh service status error', { error: error as Error });
      
      res.status(500).json({
        success: false,
        error: '刷新服务状态时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 清除响应缓存
   */
  public async clearCache(req: Request, res: Response): Promise<void> {
    try {
      this.aiManager.clearCache();
      
      logger.info('AI response cache cleared');

      res.json({
        success: true,
        message: '响应缓存已清除',
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Clear cache error', { error: error as Error });
      
      res.status(500).json({
        success: false,
        error: '清除缓存时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 获取缓存统计信息
   */
  public async getCacheStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = this.aiManager.getCacheStats();
      
      logger.info('Retrieved cache stats', { size: stats.size });

      res.json({
        success: true,
        stats,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      logger.error('Get cache stats error', { error: error as Error });
      
      res.status(500).json({
        success: false,
        error: '获取缓存统计信息时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }

  /**
   * 简单的聊天接口（用于快速测试）
   */
  public async simpleChat(req: Request, res: Response): Promise<void> {
    try {
      const { message, provider } = req.body;

      // 验证请求参数
      if (!message || typeof message !== 'string') {
        res.status(400).json({
          success: false,
          error: '消息不能为空且必须是字符串'
        });
        return;
      }

      // 构建消息数组
      const messages = [
        {
          role: 'user',
          content: message.trim()
        }
      ];

      // 设置选项
      const options: AIRequestOptions = {
        provider: provider || AIProvider.AUTO,
        priority: 'balanced',
        fallbackEnabled: true
      };

      logger.info('Processing simple chat request', { 
        message: message.substring(0, 50) + '...',
        provider: options.provider 
      });

      // 调用AI服务管理器
      const response = await this.aiManager.chat(messages, options);

      // 返回响应
      res.json({
        success: response.success,
        content: response.content,
        provider: response.provider,
        responseTime: response.responseTime,
        confidence: response.confidence,
        error: response.error
      });

    } catch (error) {
      logger.error('Simple chat request error', { error: error as Error, body: req.body });
      
      res.status(500).json({
        success: false,
        error: '处理简单聊天请求时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  }
}

export default AIController;