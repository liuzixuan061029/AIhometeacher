import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { OpenSpecService } from '../services/openspecService';

/**
 * OpenSpec控制器
 * 处理OpenSpec快捷键命令的HTTP请求
 */
export class OpenSpecController {
  private openspecService: OpenSpecService;

  constructor() {
    this.openspecService = new OpenSpecService();
  }

  /**
   * 处理OpenSpec命令
   * POST /api/openspec/command
   */
  handleCommand = async (req: Request, res: Response): Promise<void> => {
    try {
      const { command, args } = req.body;

      // 验证请求参数
      if (!command || typeof command !== 'string') {
        res.status(400).json({
          success: false,
          error: '命令不能为空且必须是字符串'
        });
        return;
      }

      if (!Array.isArray(args)) {
        res.status(400).json({
          success: false,
          error: '参数必须是数组'
        });
        return;
      }

      logger.info('Processing OpenSpec command', { command, args });

      // 调用OpenSpec服务处理命令
      const result = await this.openspecService.handleCommand(command, args);

      // 返回处理结果
      res.json({
        success: result.success,
        message: result.message,
        data: result.data || null,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('OpenSpec command handling error', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: '处理OpenSpec命令时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  };

  /**
   * 获取提案列表
   * GET /api/openspec/proposals
   */
  getProposals = async (req: Request, res: Response): Promise<void> => {
    try {
      logger.info('Retrieving OpenSpec proposals');

      const result = await this.openspecService.listProposals();

      res.json({
        success: result.success,
        message: result.message || `找到 ${result.proposals.length} 个提案`,
        proposals: result.proposals,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Get proposals error', { error });
      res.status(500).json({
        success: false,
        error: '获取提案列表时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  };

  /**
   * 创建新提案
   * POST /api/openspec/proposal
   */
  createProposal = async (req: Request, res: Response): Promise<void> => {
    try {
      const { title, description } = req.body;

      // 验证请求参数
      if (!title || typeof title !== 'string') {
        res.status(400).json({
          success: false,
          error: '标题不能为空且必须是字符串'
        });
        return;
      }

      if (!description || typeof description !== 'string') {
        res.status(400).json({
          success: false,
          error: '描述不能为空且必须是字符串'
        });
        return;
      }

      logger.info('Creating OpenSpec proposal', { title, description: description.substring(0, 100) + '...' });

      const result = await this.openspecService.createProposal(title, description);

      res.json({
        success: result.success,
        message: result.message,
        filePath: result.filePath || null,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Create proposal error', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: '创建提案时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  };

  /**
   * 应用提案
   * POST /api/openspec/apply
   */
  applyProposal = async (req: Request, res: Response): Promise<void> => {
    try {
      const { proposalId } = req.body;

      // 验证请求参数
      if (!proposalId || typeof proposalId !== 'string') {
        res.status(400).json({
          success: false,
          error: '提案ID不能为空且必须是字符串'
        });
        return;
      }

      logger.info('Applying OpenSpec proposal', { proposalId });

      const result = await this.openspecService.applyProposal(proposalId);

      res.json({
        success: result.success,
        message: result.message,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Apply proposal error', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: '应用提案时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  };

  /**
   * 归档提案
   * POST /api/openspec/archive
   */
  archiveProposal = async (req: Request, res: Response): Promise<void> => {
    try {
      const { proposalId } = req.body;

      // 验证请求参数
      if (!proposalId || typeof proposalId !== 'string') {
        res.status(400).json({
          success: false,
          error: '提案ID不能为空且必须是字符串'
        });
        return;
      }

      logger.info('Archiving OpenSpec proposal', { proposalId });

      const result = await this.openspecService.archiveProposal(proposalId);

      res.json({
        success: result.success,
        message: result.message,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Archive proposal error', { error, body: req.body });
      res.status(500).json({
        success: false,
        error: '归档提案时发生错误',
        details: error instanceof Error ? error.message : '未知错误'
      });
    }
  };

  /**
   * 处理快捷键命令的便捷方法
   * 这个方法可以用于处理来自聊天界面的快捷键
   */
  handleShortcut = async (message: string): Promise<{ success: boolean; response: string }> => {
    try {
      // 检查是否是OpenSpec快捷键
      if (!message.startsWith('/openspec:')) {
        return {
          success: false,
          response: '不是OpenSpec快捷键命令'
        };
      }

      // 解析命令和参数
      const parts = message.substring('/openspec:'.length).trim().split(' ');
      const command = parts[0];
      const args = parts.slice(1);

      logger.info('Processing OpenSpec shortcut', { command, args });

      // 调用OpenSpec服务处理命令
      const result = await this.openspecService.handleCommand(command, args);

      return {
        success: result.success,
        response: result.message
      };
    } catch (error) {
      logger.error('OpenSpec shortcut handling error', { error, message });
      return {
        success: false,
        response: `处理OpenSpec快捷键失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  };
}

export default new OpenSpecController();