import { Server, Socket } from 'socket.io';
import { logger } from '@/utils/logger';

// 扩展Socket接口以包含用户信息
interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

// 存储在线用户
const onlineUsers = new Map<string, AuthenticatedSocket>();

// 存储房间信息
const rooms = new Map<string, Set<string>>();

export const handleSocketConnection = (socket: AuthenticatedSocket, io: Server) => {
  logger.info(`Socket connected: ${socket.id}`);

  // 用户认证
  socket.on('authenticate', (token: string) => {
    try {
      // TODO: 验证JWT令牌
      // const decoded = verifyToken(token);
      
      // 暂时使用模拟数据
      socket.userId = 'user123';
      socket.username = 'testuser';
      
      // 添加到在线用户列表
      onlineUsers.set(socket.userId, socket);
      
      // 通知用户认证成功
      socket.emit('authenticated', {
        success: true,
        user: {
          id: socket.userId,
          username: socket.username
        }
      });
      
      // 广播用户上线
      socket.broadcast.emit('user_online', {
        userId: socket.userId,
        username: socket.username
      });
      
      logger.info(`User authenticated: ${socket.username} (${socket.userId})`);
    } catch (error) {
      logger.error('Socket authentication failed:', error);
      socket.emit('authentication_error', {
        success: false,
        error: '认证失败'
      });
    }
  });

  // 加入房间（学习会话）
  socket.on('join_room', (roomId: string) => {
    if (!socket.userId) {
      socket.emit('error', { message: '请先进行认证' });
      return;
    }

    // 离开之前的房间
    socket.rooms.forEach(room => {
      if (room !== socket.id) {
        socket.leave(room);
        if (rooms.has(room)) {
          const roomUsers = rooms.get(room)!;
          roomUsers.delete(socket.userId!);
          if (roomUsers.size === 0) {
            rooms.delete(room);
          }
        }
      }
    });

    // 加入新房间
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    rooms.get(roomId)!.add(socket.userId);

    socket.emit('joined_room', { roomId });
    socket.to(roomId).emit('user_joined', {
      userId: socket.userId,
      username: socket.username
    });

    logger.info(`User ${socket.username} joined room: ${roomId}`);
  });

  // 离开房间
  socket.on('leave_room', (roomId: string) => {
    if (!socket.userId) return;

    socket.leave(roomId);
    
    if (rooms.has(roomId)) {
      const roomUsers = rooms.get(roomId)!;
      roomUsers.delete(socket.userId);
      if (roomUsers.size === 0) {
        rooms.delete(roomId);
      }
    }

    socket.emit('left_room', { roomId });
    socket.to(roomId).emit('user_left', {
      userId: socket.userId,
      username: socket.username
    });

    logger.info(`User ${socket.username} left room: ${roomId}`);
  });

  // 发送消息
  socket.on('send_message', (data: {
    roomId: string;
    message: string;
    type: 'text' | 'image' | 'file';
    metadata?: any;
  }) => {
    if (!socket.userId) {
      socket.emit('error', { message: '请先进行认证' });
      return;
    }

    const messageData = {
      id: generateMessageId(),
      userId: socket.userId,
      username: socket.username,
      message: data.message,
      type: data.type || 'text',
      metadata: data.metadata,
      timestamp: new Date().toISOString()
    };

    // 发送到房间内的所有用户（包括发送者）
    io.to(data.roomId).emit('new_message', messageData);

    logger.info(`Message sent in room ${data.roomId} by ${socket.username}`);
  });

  // 开始学习会话
  socket.on('start_session', (data: {
    subject: string;
    topic: string;
    duration: number;
  }) => {
    if (!socket.userId) {
      socket.emit('error', { message: '请先进行认证' });
      return;
    }

    const sessionData = {
      sessionId: generateSessionId(),
      userId: socket.userId,
      username: socket.username,
      subject: data.subject,
      topic: data.topic,
      duration: data.duration,
      startTime: new Date().toISOString(),
      status: 'active'
    };

    socket.emit('session_started', sessionData);
    socket.broadcast.emit('user_session_started', sessionData);

    logger.info(`Study session started by ${socket.username}: ${data.subject} - ${data.topic}`);
  });

  // 结束学习会话
  socket.on('end_session', (sessionId: string) => {
    if (!socket.userId) return;

    const sessionEndData = {
      sessionId,
      userId: socket.userId,
      username: socket.username,
      endTime: new Date().toISOString(),
      status: 'completed'
    };

    socket.emit('session_ended', sessionEndData);
    socket.broadcast.emit('user_session_ended', sessionEndData);

    logger.info(`Study session ended by ${socket.username}: ${sessionId}`);
  });

  // 实时问答
  socket.on('ask_question', (data: {
    question: string;
    subject?: string;
    context?: any;
  }) => {
    if (!socket.userId) {
      socket.emit('error', { message: '请先进行认证' });
      return;
    }

    const questionData = {
      id: generateQuestionId(),
      userId: socket.userId,
      username: socket.username,
      question: data.question,
      subject: data.subject,
      context: data.context,
      timestamp: new Date().toISOString()
    };

    // 发送给AI服务处理
    // TODO: 实际实现中应该调用AI服务
    setTimeout(() => {
      const answerData = {
        questionId: questionData.id,
        answer: '这是AI生成的回答示例',
        explanation: '详细解释说明',
        confidence: 0.95,
        timestamp: new Date().toISOString()
      };

      socket.emit('question_answered', answerData);
    }, 1000);

    logger.info(`Question asked by ${socket.username}: ${data.question}`);
  });

  // 学习进度更新
  socket.on('progress_update', (data: {
    subject: string;
    topic: string;
    progress: number;
    timeSpent: number;
  }) => {
    if (!socket.userId) return;

    const progressData = {
      userId: socket.userId,
      username: socket.username,
      ...data,
      timestamp: new Date().toISOString()
    };

    socket.emit('progress_updated', progressData);
    socket.broadcast.emit('user_progress_updated', progressData);

    logger.info(`Progress updated by ${socket.username}: ${data.subject} - ${data.progress}%`);
  });

  // 情绪状态更新
  socket.on('emotion_update', (data: {
    emotions: Array<{ emotion: string; score: number }>;
    stress: number;
    engagement: number;
  }) => {
    if (!socket.userId) return;

    const emotionData = {
      userId: socket.userId,
      username: socket.username,
      ...data,
      timestamp: new Date().toISOString()
    };

    // 可以根据情绪状态提供实时反馈
    if (data.stress > 80) {
      socket.emit('stress_alert', {
        message: '检测到高压力水平，建议休息一下',
        suggestions: ['深呼吸', '短暂休息', '听音乐']
      });
    }

    logger.info(`Emotion updated by ${socket.username}: stress=${data.stress}, engagement=${data.engagement}`);
  });

  // 断开连接
  socket.on('disconnect', () => {
    if (socket.userId) {
      // 从在线用户列表移除
      onlineUsers.delete(socket.userId);
      
      // 离开所有房间
      socket.rooms.forEach(room => {
        if (room !== socket.id) {
          socket.leave(room);
          if (rooms.has(room)) {
            const roomUsers = rooms.get(room)!;
            roomUsers.delete(socket.userId!);
            if (roomUsers.size === 0) {
              rooms.delete(room);
            } else {
              socket.to(room).emit('user_left', {
                userId: socket.userId!,
                username: socket.username
              });
            }
          }
        }
      });

      // 广播用户离线
      socket.broadcast.emit('user_offline', {
        userId: socket.userId,
        username: socket.username
      });

      logger.info(`User disconnected: ${socket.username} (${socket.userId})`);
    } else {
      logger.info(`Unauthenticated socket disconnected: ${socket.id}`);
    }
  });

  // 错误处理
  socket.on('error', (error) => {
    logger.error(`Socket error for ${socket.username || socket.id}:`, error);
  });
};

// 工具函数
function generateMessageId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateQuestionId(): string {
  return `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 获取在线用户数量
export const getOnlineUserCount = (): number => {
  return onlineUsers.size;
};

// 获取房间信息
export const getRoomInfo = (roomId: string): { userCount: number; users: string[] } | null => {
  const roomUsers = rooms.get(roomId);
  if (!roomUsers) return null;
  
  return {
    userCount: roomUsers.size,
    users: Array.from(roomUsers)
  };
};

// 向特定用户发送消息
export const sendToUser = (userId: string, event: string, data: any, io: Server): void => {
  const user = onlineUsers.get(userId);
  if (user) {
    user.emit(event, data);
  }
};

// 向房间广播消息
export const broadcastToRoom = (roomId: string, event: string, data: any, io: Server): void => {
  io.to(roomId).emit(event, data);
};