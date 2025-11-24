import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

export const config = {
  // 服务器配置
  port: process.env.PORT || 8000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // 数据库配置
  database: {
    url: process.env.MONGODB_URL || 'mongodb://localhost:27017/aihometeacher',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    } as any,
  },
  
  // Redis配置
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  
  // JWT配置
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  // AI服务配置
  ai: {
    // DeepSeek API配置
    deepseek: {
      apiKey: process.env.DEEPSEEK_API_KEY || '',
      baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
    },
    
    // Kimi API配置
    kimi: {
      apiKey: process.env.KIMI_API_KEY || '',
      baseURL: process.env.KIMI_BASE_URL || 'https://api.moonshot.cn/v1',
      model: process.env.KIMI_MODEL || 'moonshot-v1-8k',
    },
    
    // OpenAI API配置
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    },
    
    // Google Gemini API配置
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-pro',
    },
    
    // 智谱AI API配置
    zhipuai: {
      apiKey: process.env.ZHIPUAI_API_KEY || '',
      baseURL: process.env.ZHIPUAI_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4',
      model: process.env.ZHIPUAI_MODEL || 'glm-4',
    },
  },
  
  // 文件上传配置
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
    allowedFileTypes: process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    uploadPath: process.env.UPLOAD_PATH || './uploads',
  },
  
  // CORS配置
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  },
  
  // 日志配置
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'combined',
  },
};

// 验证必需的环境变量
export const validateConfig = (): void => {
  const requiredVars: string[] = [];
  
  if (!config.ai.deepseek.apiKey) {
    requiredVars.push('DEEPSEEK_API_KEY');
  }
  
  if (requiredVars.length > 0) {
    console.warn(`警告: 以下环境变量未配置，相关功能可能无法正常工作: ${requiredVars.join(', ')}`);
  }
};

export default config;