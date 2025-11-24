import express from 'express';
import { Request, Response } from 'express';
import { chatService } from '../services/chatService';

const router = express.Router();

// 聊天接口
router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { message, conversationId, systemPrompt } = req.body;
    
    // 设置SSE响应头
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // 调用聊天服务处理流式响应
    await chatService.handleStreamChat(
      message,
      conversationId,
      systemPrompt,
      (chunk) => {
        // 发送SSE数据
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }
    );

    // 结束SSE流
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Chat API error:', error);
    res.write(`data: ${JSON.stringify({ error: '聊天服务暂时不可用' })}\n\n`);
    res.end();
  }
});

// 获取对话历史
router.get('/conversations/:conversationId/messages', async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;
    const messages = await chatService.getConversationHistory(conversationId);
    res.json({ success: true, messages });
  } catch (error) {
    console.error('Get conversation history error:', error);
    res.status(500).json({ success: false, error: '获取对话历史失败' });
  }
});

// 创建新对话
router.post('/conversations', async (req: Request, res: Response) => {
  try {
    const { title } = req.body;
    const conversation = await chatService.createConversation(title);
    res.json({ success: true, conversation });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({ success: false, error: '创建对话失败' });
  }
});

// 获取所有对话列表
router.get('/conversations', async (req: Request, res: Response) => {
  try {
    const conversations = await chatService.getAllConversations();
    res.json({ success: true, conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ success: false, error: '获取对话列表失败' });
  }
});

// 删除对话
router.delete('/conversations/:conversationId', async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;
    await chatService.deleteConversation(conversationId);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({ success: false, error: '删除对话失败' });
  }
});

export default router;