# ChatGPT风格对话系统实现方案

## 项目概述

本项目实现了一个类似ChatGPT的完整对话系统，支持流式回复、Markdown渲染、代码高亮和上下文记忆等功能。

## 技术栈

### 前端
- **React 18.2.0** - UI框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **React Markdown** - Markdown渲染
- **React Syntax Highlighter** - 代码高亮
- **Framer Motion** - 动画效果
- **Lucide React** - 图标库
- **React Hot Toast** - 通知提示

### 后端
- **Node.js** - 运行环境
- **Express** - Web框架
- **TypeScript** - 类型安全
- **UUID** - 唯一标识符生成
- **Axios** - HTTP客户端

## 功能特性

### 前端功能
- ✅ 连续对话支持
- ✅ 流式回复（文字逐字显示）
- ✅ Markdown渲染
- ✅ 代码高亮
- ✅ 上下文记忆
- ✅ 对话历史管理
- ✅ 响应式设计
- ✅ 动画效果
- ✅ 侧边栏对话列表
- ✅ 新建/删除对话

### 后端功能
- ✅ Kimi/Kilo API调用
- ✅ 系统prompt支持
- ✅ 上下文messages管理
- ✅ 流式输出SSE
- ✅ 对话持久化存储
- ✅ RESTful API接口

## 安装和运行

### 1. 克隆项目
```bash
git clone <repository-url>
cd AIhometeacher
```

### 2. 安装依赖

#### 后端依赖
```bash
cd backend
npm install
```

#### 前端依赖
```bash
cd ../frontend
npm install
```

### 3. 环境配置

#### 后端环境变量
在`backend`目录下创建`.env`文件：
```env
# 服务器配置
PORT=8000
NODE_ENV=development

# API密钥配置
KIMI_API_KEY=your_kimi_api_key_here
KILO_API_KEY=your_kilo_api_key_here

# 前端URL
FRONTEND_URL=http://localhost:3000
```

### 4. 启动服务

#### 启动后端
```bash
cd backend
npm run build
npm start
```

#### 启动前端
```bash
cd frontend
npm start
```

### 5. 访问应用

- 前端应用: http://localhost:3000
- 聊天页面: http://localhost:3000/chat
- 后端API: http://localhost:8000

## API接口

### 聊天接口
- **URL**: `POST /api/chat/chat`
- **请求体**:
```json
{
  "message": "用户消息",
  "conversationId": "对话ID（可选）",
  "systemPrompt": "系统提示词（可选）"
}
```
- **响应**: Server-Sent Events (SSE) 流式数据

### 对话管理接口
- `GET /api/chat/conversations` - 获取所有对话
- `POST /api/chat/conversations` - 创建新对话
- `GET /api/chat/conversations/:id/messages` - 获取对话历史
- `DELETE /api/chat/conversations/:id` - 删除对话

## 使用说明

### 1. 开始对话
1. 访问 http://localhost:3000/chat
2. 点击"新对话"按钮或直接在输入框输入消息
3. 系统会自动创建对话并开始流式回复

### 2. 管理对话
- 在左侧边栏查看所有对话历史
- 点击对话标题加载历史记录
- 点击删除按钮删除不需要的对话

### 3. 高级功能
- 支持Markdown格式输入和输出
- 代码块自动高亮显示
- 支持Enter发送，Shift+Enter换行
- 流式回复过程中可点击"停止"按钮中断

## 开发说明

### 项目结构
```
AIhometeacher/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── chat.ts          # 聊天路由
│   │   ├── services/
│   │   │   └── chatService.ts   # 聊天服务
│   │   └── index.ts            # 主服务器文件
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── ChatInterface.tsx # 聊天界面组件
    │   ├── pages/
    │   │   └── ChatPage.tsx      # 聊天页面
    │   └── App.tsx              # 主应用组件
    └── package.json
```

### 核心文件说明

#### 后端核心文件
- `backend/src/routes/chat.ts` - 聊天API路由定义
- `backend/src/services/chatService.ts` - 聊天业务逻辑实现

#### 前端核心文件
- `frontend/src/components/ChatInterface.tsx` - 聊天界面组件
- `frontend/src/pages/ChatPage.tsx` - 聊天页面容器

## 扩展功能

### 1. 添加新的AI服务
在`chatService.ts`中添加新的API调用方法：
```typescript
private async callNewAIAPI(
  messages: ChatMessage[],
  onChunk: (chunk: StreamChunk) => void
): Promise<void> {
  // 实现新API的流式调用
}
```

### 2. 自定义UI主题
修改`ChatInterface.tsx`中的Tailwind CSS类名来自定义样式。

### 3. 添加消息类型
扩展`Message`接口以支持更多消息类型（图片、文件等）。

## 故障排除

### 常见问题

1. **API密钥错误**
   - 确保`.env`文件中的API密钥正确
   - 检查API密钥是否有足够的配额

2. **前端无法连接后端**
   - 确保后端服务在8000端口运行
   - 检查CORS配置

3. **流式响应不工作**
   - 确保浏览器支持Server-Sent Events
   - 检查网络连接

4. **依赖安装失败**
   - 尝试删除`node_modules`和`package-lock.json`
   - 重新运行`npm install`

## 性能优化

### 前端优化
- 使用React.memo减少不必要的重渲染
- 实现虚拟滚动处理大量消息
- 懒加载历史对话

### 后端优化
- 添加Redis缓存减少API调用
- 实现请求限流防止滥用
- 优化数据库查询

## 部署指南

### Docker部署
```dockerfile
# 后端Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 8000
CMD ["node", "dist/index.js"]
```

### 环境变量配置
生产环境需要配置以下环境变量：
- `NODE_ENV=production`
- `PORT=8000`
- `KIMI_API_KEY=production_key`
- `FRONTEND_URL=https://yourdomain.com`

## 许可证

MIT License

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 创建Pull Request

## 联系方式

如有问题或建议，请提交Issue或联系开发团队。