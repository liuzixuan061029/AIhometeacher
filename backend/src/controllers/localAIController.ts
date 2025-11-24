import { Request, Response } from 'express';
import { LocalAIService } from '../services/localAIService';
import { logger } from '../utils/logger';

// 使用单例模式避免重复初始化
let localAIServiceInstance: LocalAIService | null = null;

const getLocalAIService = (): LocalAIService => {
  if (!localAIServiceInstance) {
    localAIServiceInstance = new LocalAIService();
  }
  return localAIServiceInstance;
};

export class LocalAIController {
  private localAIService: LocalAIService;

  constructor() {
    this.localAIService = getLocalAIService();
  }

  public chat = async (req: Request, res: Response): Promise<void> => {
    try {
      const { messages, temperature = 0.7, maxTokens = 4000 } = req.body;

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({
          success: false,
          error: '请提供有效的消息数组'
        });
        return;
      }

      // 获取最后一条用户消息
      const lastMessage = messages[messages.length - 1];
      if (!lastMessage || lastMessage.role !== 'user') {
        res.status(400).json({
          success: false,
          error: '最后一条消息必须是用户消息'
        });
        return;
      }

      logger.info('Local AI processing chat request', { 
        messageCount: messages.length,
        temperature,
        maxTokens,
        userMessage: lastMessage.content.substring(0, 100) + '...'
      });

      // 使用本地AI服务处理问题
      const response = await this.localAIService.processQuestion(lastMessage.content);

      if (response.success) {
        res.json({
          success: true,
          data: {
            choices: [{
              message: {
                role: 'assistant',
                content: response.answer
              }
            }],
            usage: {
              prompt_tokens: lastMessage.content.length,
              completion_tokens: response.answer.length,
              total_tokens: lastMessage.content.length + response.answer.length
            },
            model: 'local-ai',
            confidence: response.confidence
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: response.answer
        });
      }

    } catch (error) {
      logger.error('Local AI chat controller error', { error: error as Error, stack: (error as Error).stack });
      res.status(500).json({
        success: false,
        error: '本地AI服务暂时不可用，请稍后再试'
      });
    }
  };

  public analyzeImage = async (req: Request, res: Response): Promise<void> => {
    try {
      const { image, prompt = '请描述这张图片的内容' } = req.body;

      if (!image) {
        res.status(400).json({
          success: false,
          error: '请提供图片数据'
        });
        return;
      }

      logger.info('Local AI processing image analysis request', { 
        prompt: prompt.substring(0, 50) + '...',
        imageSize: image.length
      });

      // 模拟图片文本提取（实际应用中可以使用OCR）
      const extractedText = this.extractTextFromImage(image);
      
      // 使用本地AI服务分析图片文本
      const response = await this.localAIService.processImageWithText(extractedText);

      if (response.success) {
        res.json({
          success: true,
          data: {
            description: response.answer,
            confidence: response.confidence,
            extractedText: extractedText
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: response.answer
        });
      }

    } catch (error) {
      logger.error('Local AI image analysis controller error', { error: error as Error, stack: (error as Error).stack });
      res.status(500).json({
        success: false,
        error: '图片分析服务暂时不可用，请稍后再试'
      });
    }
  };

  public status = async (req: Request, res: Response): Promise<void> => {
    try {
      // 本地AI服务总是可用的
      res.json({
        success: true,
        data: {
          available: true,
          model: 'local-ai',
          version: '1.0.0',
          capabilities: [
            'text_chat',
            'basic_math',
            'concept_explanation',
            'simple_calculation',
            'image_text_analysis'
          ],
          limitations: [
            '无法进行复杂推理',
            '知识库有限',
            '图片分析仅支持文本提取'
          ]
        }
      });

    } catch (error) {
      logger.error('Local AI status check error', { error: error as Error, stack: (error as Error).stack });
      res.status(500).json({
        success: false,
        error: '状态检查失败'
      });
    }
  };

  private extractTextFromImage(base64Image: string): string {
    // 这是一个简化的模拟函数
    // 实际应用中应该使用OCR服务如Tesseract.js
    
    // 检测是否是数学相关的图片
    const imageLower = base64Image.toLowerCase();
    
    if (imageLower.includes('math') || imageLower.includes('equation') || imageLower.includes('formula')) {
      return '检测到数学公式或方程式';
    }
    
    if (imageLower.includes('graph') || imageLower.includes('chart')) {
      return '检测到图表或图形';
    }
    
    if (imageLower.includes('text') || imageLower.includes('document')) {
      return '检测到文本内容';
    }
    
    return '检测到图片内容，但无法提取具体文本';
  }
}