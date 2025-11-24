import { Request, Response } from 'express';
import { deepseekService } from '../services/deepseekService';
import { logger } from '../utils/logger';

/**
 * DeepSeek API控制器
 */
export class DeepSeekController {
  /**
   * 处理聊天请求
   */
  static async chat(req: Request, res: Response): Promise<void> {
    try {
      const { messages, options = {} } = req.body;

      // 验证输入
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({
          success: false,
          error: '请提供有效的对话消息'
        });
        return;
      }

      // 调用DeepSeek API
      const response = await deepseekService.chat(messages, options);
      const content = response.choices[0]?.message?.content || '';

      res.json({
        success: true,
        data: {
          content,
          raw: response
        }
      });
    } catch (error: any) {
      logger.error('DeepSeek chat controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message || '处理聊天请求时发生错误'
      });
    }
  }

  /**
   * 处理图片分析请求
   */
  static async analyzeImage(req: Request, res: Response): Promise<void> {
    try {
      const { imageData, prompt, options = {} } = req.body;

      // 验证输入
      if (!imageData) {
        res.status(400).json({
          success: false,
          error: '请提供图片数据'
        });
        return;
      }

      if (!prompt) {
        res.status(400).json({
          success: false,
          error: '请提供分析提示词'
        });
        return;
      }

      // 调用DeepSeek API - 暂时返回模拟响应
      const content = `图片分析功能正在开发中，请稍后再试。`;

      res.json({
        success: true,
        data: {
          content
        }
      });
    } catch (error: any) {
      logger.error('DeepSeek image analysis controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message || '处理图片分析请求时发生错误'
      });
    }
  }

  /**
   * 检查API状态
   */
  static async checkStatus(req: Request, res: Response): Promise<void> {
    try {
      const status = {
        available: deepseekService.isServiceAvailable(),
        timestamp: new Date().toISOString()
      };
      
      res.json({
        success: true,
        data: status
      });
    } catch (error: any) {
      logger.error('DeepSeek status check controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message || '检查API状态时发生错误'
      });
    }
  }
}

export default DeepSeekController;