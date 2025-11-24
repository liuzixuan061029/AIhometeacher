import { logger } from '../utils/logger';
import { deepseekService } from './deepseekService';
import { LocalAIService, LocalAIResponse } from './localAIService';

// AI服务提供商枚举
export enum AIProvider {
  DEEPSEEK = 'deepseek',
  LOCAL = 'local',
  AUTO = 'auto'
}

// AI服务状态接口
export interface AIServiceStatus {
  provider: AIProvider;
  available: boolean;
  responseTime?: number;
  error?: string;
  lastChecked: Date;
}

// AI请求选项
export interface AIRequestOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  priority?: 'speed' | 'quality' | 'balanced';
  fallbackEnabled?: boolean;
  provider?: AIProvider;
}

// AI响应接口
export interface AIResponse {
  success: boolean;
  content: string;
  provider: AIProvider;
  responseTime: number;
  confidence?: number;
  error?: string;
}

// 图片分析请求选项
export interface ImageAnalysisOptions extends AIRequestOptions {
  prompt?: string;
}

/**
 * AI服务管理器
 * 统一管理多个AI服务提供商，实现智能选择和故障转移
 */
export class AIServiceManager {
  private static instance: AIServiceManager;
  private serviceStatus: Map<AIProvider, AIServiceStatus> = new Map();
  private responseCache: Map<string, AIResponse> = new Map();
  private localAI: LocalAIService;
  
  // 服务优先级配置
  private providerPriority: AIProvider[] = [
    AIProvider.DEEPSEEK,
    AIProvider.LOCAL
  ];

  private constructor() {
    this.localAI = new LocalAIService();
    this.initializeServiceStatus();
    this.startHealthCheck();
  }

  /**
   * 获取AI服务管理器单例
   */
  public static getInstance(): AIServiceManager {
    if (!AIServiceManager.instance) {
      AIServiceManager.instance = new AIServiceManager();
    }
    return AIServiceManager.instance;
  }

  /**
   * 初始化服务状态
   */
  private initializeServiceStatus(): void {
    this.serviceStatus.set(AIProvider.DEEPSEEK, {
      provider: AIProvider.DEEPSEEK,
      available: false,
      lastChecked: new Date()
    });

    this.serviceStatus.set(AIProvider.LOCAL, {
      provider: AIProvider.LOCAL,
      available: true,
      lastChecked: new Date()
    });
  }

  /**
   * 启动健康检查
   */
  private startHealthCheck(): void {
    // 立即检查一次
    this.checkAllServicesHealth();
    
    // 每30秒检查一次
    setInterval(() => {
      this.checkAllServicesHealth();
    }, 30000);
  }

  /**
   * 检查所有AI服务的健康状态
   */
  private async checkAllServicesHealth(): Promise<void> {
    logger.info('Checking AI services health...');
    
    // 检查DeepSeek服务
    try {
      const startTime = Date.now();
      const isAvailable = await deepseekService.checkHealth();
      const responseTime = Date.now() - startTime;
      
      this.serviceStatus.set(AIProvider.DEEPSEEK, {
        provider: AIProvider.DEEPSEEK,
        available: isAvailable,
        responseTime,
        error: isAvailable ? undefined : 'DeepSeek API不可用',
        lastChecked: new Date()
      });
      
      logger.info('DeepSeek service health checked', {
        available: isAvailable,
        responseTime
      });
    } catch (error) {
      this.serviceStatus.set(AIProvider.DEEPSEEK, {
        provider: AIProvider.DEEPSEEK,
        available: false,
        error: error as string,
        lastChecked: new Date()
      });
      
      logger.error('DeepSeek service health check failed', { error });
    }

    // 本地AI服务始终可用
    this.serviceStatus.set(AIProvider.LOCAL, {
      provider: AIProvider.LOCAL,
      available: true,
      responseTime: 50, // 本地服务响应时间较快
      lastChecked: new Date()
    });
  }

  /**
   * 获取最佳AI服务提供商
   */
  private getBestProvider(priority: 'speed' | 'quality' | 'balanced' = 'balanced'): AIProvider {
    const availableProviders = Array.from(this.serviceStatus.entries())
      .filter(([_, status]) => status.available)
      .sort(([_, a], [__, b]) => {
        switch (priority) {
          case 'speed':
            return (a.responseTime || Infinity) - (b.responseTime || Infinity);
          case 'quality':
            // 优先使用外部AI服务（质量更高）
            return a.provider === AIProvider.DEEPSEEK ? -1 : 
                   b.provider === AIProvider.DEEPSEEK ? 1 : 0;
          case 'balanced':
          default:
            // 平衡模式和响应时间，但优先外部服务
            if (a.provider === AIProvider.DEEPSEEK && b.provider !== AIProvider.DEEPSEEK) return -1;
            if (b.provider === AIProvider.DEEPSEEK && a.provider !== AIProvider.DEEPSEEK) return 1;
            return (a.responseTime || Infinity) - (b.responseTime || Infinity);
        }
      })
      .map(([provider, _]) => provider);

    if (availableProviders.length === 0) {
      logger.warn('No AI providers available, falling back to local');
      return AIProvider.LOCAL;
    }

    const selectedProvider = availableProviders[0];
    logger.info('Selected AI provider', { provider: selectedProvider, priority });
    
    return selectedProvider;
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(content: string, type: 'text' | 'image' = 'text'): string {
    const hash = this.simpleHash(content);
    return `${type}:${hash}`;
  }

  /**
   * 简单哈希函数
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * 发送文本聊天请求
   */
  public async chat(
    messages: Array<{ role: string; content: string }>,
    options: AIRequestOptions = {}
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const { priority = 'balanced', fallbackEnabled = true, ...aiOptions } = options;
    
    // 生成缓存键
    const messageContent = messages.map(m => m.content).join('|');
    const cacheKey = this.generateCacheKey(messageContent);
    
    // 检查缓存
    if (this.responseCache.has(cacheKey)) {
      const cachedResponse = this.responseCache.get(cacheKey)!;
      logger.info('Returning cached response', { cacheKey });
      return {
        ...cachedResponse,
        responseTime: Date.now() - startTime
      };
    }

    // 获取最佳提供商
    let provider = options.provider || this.getBestProvider(priority);
    
    // 如果指定了AUTO，则自动选择
    if (provider === AIProvider.AUTO) {
      provider = this.getBestProvider(priority);
    }

    let response: AIResponse;
    let attempts = 0;
    const maxAttempts = fallbackEnabled ? 2 : 1;

    // 尝试获取响应
    while (attempts < maxAttempts) {
      attempts++;
      
      try {
        const providerStatus = this.serviceStatus.get(provider);
        
        if (!providerStatus?.available) {
          throw new Error(`Provider ${provider} is not available`);
        }

        logger.info('Attempting AI chat request', { 
          provider, 
          attempts, 
          messageCount: messages.length 
        });

        // 根据提供商调用相应的服务
        if (provider === AIProvider.DEEPSEEK) {
          // 转换消息格式以匹配DeepSeekMessage类型
          const deepseekMessages = messages.map(msg => ({
            role: msg.role as 'system' | 'user' | 'assistant',
            content: msg.content
          }));
          const deepseekResponse = await deepseekService.chat(deepseekMessages, aiOptions);
          const content = deepseekResponse.choices[0]?.message?.content || '';
          
          response = {
            success: true,
            content,
            provider,
            responseTime: Date.now() - startTime,
            confidence: 0.9
          };
        } else {
          // 本地AI服务
          const userMessage = messages[messages.length - 1]?.content || '';
          const localResponse = await this.localAI.processQuestion(userMessage);
          
          response = {
            success: localResponse.success,
            content: localResponse.answer,
            provider,
            responseTime: Date.now() - startTime,
            confidence: localResponse.confidence
          };
        }

        // 成功获取响应，缓存并返回
        this.responseCache.set(cacheKey, response);
        
        // 限制缓存大小
        if (this.responseCache.size > 1000) {
          const firstKey = this.responseCache.keys().next().value;
          if (firstKey) {
            this.responseCache.delete(firstKey);
          }
        }

        logger.info('AI chat request successful', {
          provider,
          responseTime: response.responseTime,
          contentLength: response.content.length
        });

        return response;

      } catch (error) {
        logger.error(`AI chat request failed with provider ${provider}`, {
          error: error as Error,
          attempts,
          provider
        });

        // 如果启用了故障转移，尝试下一个提供商
        if (fallbackEnabled && attempts < maxAttempts) {
          // 更新当前提供商状态
          this.serviceStatus.set(provider, {
            ...this.serviceStatus.get(provider)!,
            available: false,
            error: error as string,
            lastChecked: new Date()
          });

          // 选择下一个可用的提供商
          provider = this.getBestProvider(priority);
          logger.info('Falling back to next provider', { newProvider: provider });
        } else {
          // 所有尝试都失败
          response = {
            success: false,
            content: '',
            provider,
            responseTime: Date.now() - startTime,
            error: error as string
          };
          break;
        }
      }
    }

    return response!;
  }

  /**
   * 分析图片
   */
  public async analyzeImage(
    imageData: string,
    prompt: string = '请分析这张图片的内容',
    options: ImageAnalysisOptions = {}
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const { priority = 'balanced', fallbackEnabled = true, ...aiOptions } = options;
    
    // 获取最佳提供商
    let provider = options.provider || this.getBestProvider(priority);
    
    // 如果指定了AUTO，则自动选择
    if (provider === AIProvider.AUTO) {
      provider = this.getBestProvider(priority);
    }

    let response: AIResponse;
    let attempts = 0;
    const maxAttempts = fallbackEnabled ? 2 : 1;

    // 尝试获取响应
    while (attempts < maxAttempts) {
      attempts++;
      
      try {
        const providerStatus = this.serviceStatus.get(provider);
        
        if (!providerStatus?.available) {
          throw new Error(`Provider ${provider} is not available`);
        }

        logger.info('Attempting AI image analysis', { 
          provider, 
          attempts,
          prompt: prompt.substring(0, 50) + '...'
        });

        // 根据提供商调用相应的服务
        if (provider === AIProvider.DEEPSEEK) {
          // 暂时返回模拟分析结果
          const content = `图片分析功能正在开发中，请稍后再试。`;
          
          response = {
            success: true,
            content,
            provider,
            responseTime: Date.now() - startTime,
            confidence: 0.9
          };
        } else {
          // 本地AI服务
          const localResponse = await this.localAI.processImageWithText(prompt);
          
          response = {
            success: localResponse.success,
            content: localResponse.answer,
            provider,
            responseTime: Date.now() - startTime,
            confidence: localResponse.confidence
          };
        }

        logger.info('AI image analysis successful', {
          provider,
          responseTime: response.responseTime,
          contentLength: response.content.length
        });

        return response;

      } catch (error) {
        logger.error(`AI image analysis failed with provider ${provider}`, {
          error: error as Error,
          attempts,
          provider
        });

        // 如果启用了故障转移，尝试下一个提供商
        if (fallbackEnabled && attempts < maxAttempts) {
          // 更新当前提供商状态
          this.serviceStatus.set(provider, {
            ...this.serviceStatus.get(provider)!,
            available: false,
            error: error as string,
            lastChecked: new Date()
          });

          // 选择下一个可用的提供商
          provider = this.getBestProvider(priority);
          logger.info('Falling back to next provider', { newProvider: provider });
        } else {
          // 所有尝试都失败
          response = {
            success: false,
            content: '',
            provider,
            responseTime: Date.now() - startTime,
            error: error as string
          };
          break;
        }
      }
    }

    return response!;
  }

  /**
   * 获取所有AI服务的状态
   */
  public getServiceStatus(): AIServiceStatus[] {
    return Array.from(this.serviceStatus.values());
  }

  /**
   * 获取特定AI服务的状态
   */
  public getProviderStatus(provider: AIProvider): AIServiceStatus | undefined {
    return this.serviceStatus.get(provider);
  }

  /**
   * 清除响应缓存
   */
  public clearCache(): void {
    this.responseCache.clear();
    logger.info('AI response cache cleared');
  }

  /**
   * 获取缓存统计信息
   */
  public getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.responseCache.size,
      keys: Array.from(this.responseCache.keys())
    };
  }

  /**
   * 手动刷新服务状态
   */
  public async refreshServiceStatus(): Promise<void> {
    await this.checkAllServicesHealth();
  }
}

export default AIServiceManager;