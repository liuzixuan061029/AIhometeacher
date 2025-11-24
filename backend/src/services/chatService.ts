import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

// 对话消息接口
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

// 对话接口
export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

// AI响应块接口
export interface StreamChunk {
  content?: string;
  done?: boolean;
  error?: string;
}

class ChatService {
  private conversations: Map<string, Conversation> = new Map();
  private dataDir: string;
  private kimiApiKey: string;
  private kiloApiKey: string;
  private defaultSystemPrompt: string = '你是一个专业的AI家教助手，擅长解答各种学科问题，请用清晰、准确、易懂的方式回答学生的问题。';

  constructor() {
    // 设置数据存储目录
    this.dataDir = path.join(process.cwd(), 'data', 'conversations');
    this.ensureDataDir();
    
    // 从环境变量获取API密钥
    this.kimiApiKey = process.env.KIMI_API_KEY || '';
    this.kiloApiKey = process.env.KILO_API_KEY || '';
    
    // 加载已有对话
    this.loadConversations();
  }

  // 确保数据目录存在
  private ensureDataDir(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  // 加载所有对话
  private loadConversations(): void {
    try {
      if (!fs.existsSync(this.dataDir)) return;
      
      const files = fs.readdirSync(this.dataDir);
      files.forEach(file => {
        if (file.endsWith('.json')) {
          try {
            const filePath = path.join(this.dataDir, file);
            const data = fs.readFileSync(filePath, 'utf8');
            const conversation: Conversation = JSON.parse(data);
            this.conversations.set(conversation.id, conversation);
          } catch (error) {
            console.error(`Failed to load conversation from ${file}:`, error);
          }
        }
      });
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  }

  // 保存对话到文件
  private saveConversation(conversation: Conversation): void {
    try {
      const filePath = path.join(this.dataDir, `${conversation.id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(conversation, null, 2));
    } catch (error) {
      console.error(`Failed to save conversation ${conversation.id}:`, error);
    }
  }

  // 创建新对话
  async createConversation(title?: string): Promise<Conversation> {
    const conversation: Conversation = {
      id: uuidv4(),
      title: title || '新对话',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    this.conversations.set(conversation.id, conversation);
    this.saveConversation(conversation);
    return conversation;
  }

  // 获取所有对话
  async getAllConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  // 获取对话历史
  async getConversationHistory(conversationId: string): Promise<ChatMessage[]> {
    const conversation = this.conversations.get(conversationId);
    return conversation ? conversation.messages : [];
  }

  // 删除对话
  async deleteConversation(conversationId: string): Promise<void> {
    this.conversations.delete(conversationId);
    
    try {
      const filePath = path.join(this.dataDir, `${conversationId}.json`);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error(`Failed to delete conversation ${conversationId}:`, error);
    }
  }

  // 添加消息到对话
  private addMessage(conversationId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>): void {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) return;

    const chatMessage: ChatMessage = {
      ...message,
      id: uuidv4(),
      timestamp: Date.now()
    };

    conversation.messages.push(chatMessage);
    conversation.updatedAt = Date.now();
    this.saveConversation(conversation);
  }

  // 调用Kimi API进行流式聊天
  private async callKimiAPI(
    messages: ChatMessage[],
    onChunk: (chunk: StreamChunk) => void
  ): Promise<void> {
    if (!this.kimiApiKey) {
      throw new Error('Kimi API密钥未配置');
    }

    try {
      const response = await axios.post(
        'https://api.moonshot.cn/v1/chat/completions',
        {
          model: 'moonshot-v1-8k',
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          stream: true
        },
        {
          headers: {
            'Authorization': `Bearer ${this.kimiApiKey}`,
            'Content-Type': 'application/json'
          },
          responseType: 'stream'
        }
      );

      let buffer = '';
      response.data.on('data', (chunk: Buffer) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              onChunk({ done: true });
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                onChunk({ content });
              }
            } catch (error) {
              // 忽略解析错误
            }
          }
        }
      });

      response.data.on('end', () => {
        onChunk({ done: true });
      });

      response.data.on('error', (error: Error) => {
        onChunk({ error: error.message });
      });
    } catch (error) {
      onChunk({ error: `Kimi API调用失败: ${error}` });
    }
  }

  // 调用Kilo API进行流式聊天
  private async callKiloAPI(
    messages: ChatMessage[],
    onChunk: (chunk: StreamChunk) => void
  ): Promise<void> {
    if (!this.kiloApiKey) {
      throw new Error('Kilo API密钥未配置');
    }

    try {
      const response = await axios.post(
        'https://api.kiloton.ai/v1/chat/completions',
        {
          model: 'kiloton-1',
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          stream: true
        },
        {
          headers: {
            'Authorization': `Bearer ${this.kiloApiKey}`,
            'Content-Type': 'application/json'
          },
          responseType: 'stream'
        }
      );

      let buffer = '';
      response.data.on('data', (chunk: Buffer) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              onChunk({ done: true });
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                onChunk({ content });
              }
            } catch (error) {
              // 忽略解析错误
            }
          }
        }
      });

      response.data.on('end', () => {
        onChunk({ done: true });
      });

      response.data.on('error', (error: Error) => {
        onChunk({ error: error.message });
      });
    } catch (error) {
      onChunk({ error: `Kilo API调用失败: ${error}` });
    }
  }

  // 处理流式聊天
  async handleStreamChat(
    message: string,
    conversationId?: string,
    systemPrompt?: string,
    onChunk?: (chunk: StreamChunk) => void
  ): Promise<string> {
    // 获取或创建对话
    let conversation: Conversation;
    if (conversationId && this.conversations.has(conversationId)) {
      conversation = this.conversations.get(conversationId)!;
    } else {
      conversation = await this.createConversation();
    }

    // 构建消息数组
    const messages: ChatMessage[] = [];
    
    // 添加系统提示
    if (systemPrompt || this.defaultSystemPrompt) {
      messages.push({
        id: uuidv4(),
        role: 'system',
        content: systemPrompt || this.defaultSystemPrompt,
        timestamp: Date.now()
      });
    }

    // 添加历史消息
    messages.push(...conversation.messages);

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: message,
      timestamp: Date.now()
    };
    messages.push(userMessage);

    // 保存用户消息
    this.addMessage(conversation.id, {
      role: 'user',
      content: message
    });

    // 构建AI响应
    let aiResponse = '';
    
    // 选择API服务（优先使用Kimi）
    if (this.kimiApiKey) {
      await this.callKimiAPI(messages, (chunk) => {
        if (chunk.content) {
          aiResponse += chunk.content;
          onChunk?.(chunk);
        } else if (chunk.error) {
          onChunk?.(chunk);
        }
      });
    } else if (this.kiloApiKey) {
      await this.callKiloAPI(messages, (chunk) => {
        if (chunk.content) {
          aiResponse += chunk.content;
          onChunk?.(chunk);
        } else if (chunk.error) {
          onChunk?.(chunk);
        }
      });
    } else {
      // 如果没有API密钥，返回模拟响应
      const mockResponse = `这是一个模拟响应。请配置Kimi或Kilo API密钥以获得真实的AI回答。\n\n您的问题是: ${message}`;
      for (const char of mockResponse) {
        aiResponse += char;
        onChunk?.({ content: char });
        await new Promise(resolve => setTimeout(resolve, 50)); // 模拟打字效果
      }
      onChunk?.({ done: true });
    }

    // 保存AI响应
    if (aiResponse) {
      this.addMessage(conversation.id, {
        role: 'assistant',
        content: aiResponse
      });
    }

    return conversation.id;
  }
}

// 导出单例实例
export const chatService = new ChatService();