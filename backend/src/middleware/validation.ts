import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface ValidationRule {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required?: boolean;
  optional?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  enum?: string[];
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

interface ValidationSchema {
  body?: Record<string, ValidationRule>;
  params?: Record<string, ValidationRule>;
  query?: Record<string, ValidationRule>;
}

interface ValidationError {
  field: string;
  message: string;
  value: any;
}

/**
 * 验证中间件
 */
export class ValidationMiddleware {
  /**
   * 验证单个值
   */
  private static validateValue(value: any, rule: ValidationRule, fieldName: string): ValidationError | null {
    // 检查必填字段
    if (rule.required && (value === undefined || value === null || value === '')) {
      return {
        field: fieldName,
        message: `${fieldName} 是必填字段`,
        value
      };
    }

    // 如果字段是可选的且值为空，跳过验证
    if (rule.optional && (value === undefined || value === null || value === '')) {
      return null;
    }

    // 类型验证
    if (value !== undefined && value !== null) {
      switch (rule.type) {
        case 'string':
          if (typeof value !== 'string') {
            return {
              field: fieldName,
              message: `${fieldName} 必须是字符串`,
              value
            };
          }

          // 字符串长度验证
          if (rule.minLength !== undefined && value.length < rule.minLength) {
            return {
              field: fieldName,
              message: `${fieldName} 长度不能少于 ${rule.minLength} 个字符`,
              value
            };
          }

          if (rule.maxLength !== undefined && value.length > rule.maxLength) {
            return {
              field: fieldName,
              message: `${fieldName} 长度不能超过 ${rule.maxLength} 个字符`,
              value
            };
          }

          // 正则表达式验证
          if (rule.pattern && !rule.pattern.test(value)) {
            return {
              field: fieldName,
              message: `${fieldName} 格式不正确`,
              value
            };
          }
          break;

        case 'number':
          const numValue = Number(value);
          if (isNaN(numValue)) {
            return {
              field: fieldName,
              message: `${fieldName} 必须是数字`,
              value
            };
          }

          // 数值范围验证
          if (rule.min !== undefined && numValue < rule.min) {
            return {
              field: fieldName,
              message: `${fieldName} 不能小于 ${rule.min}`,
              value
            };
          }

          if (rule.max !== undefined && numValue > rule.max) {
            return {
              field: fieldName,
              message: `${fieldName} 不能大于 ${rule.max}`,
              value
            };
          }
          break;

        case 'boolean':
          if (typeof value !== 'boolean') {
            return {
              field: fieldName,
              message: `${fieldName} 必须是布尔值`,
              value
            };
          }
          break;

        case 'array':
          if (!Array.isArray(value)) {
            return {
              field: fieldName,
              message: `${fieldName} 必须是数组`,
              value
            };
          }

          // 数组长度验证
          if (rule.minLength !== undefined && value.length < rule.minLength) {
            return {
              field: fieldName,
              message: `${fieldName} 至少需要 ${rule.minLength} 个元素`,
              value
            };
          }

          if (rule.maxLength !== undefined && value.length > rule.maxLength) {
            return {
              field: fieldName,
              message: `${fieldName} 最多只能有 ${rule.maxLength} 个元素`,
              value
            };
          }
          break;

        case 'object':
          if (typeof value !== 'object' || Array.isArray(value)) {
            return {
              field: fieldName,
              message: `${fieldName} 必须是对象`,
              value
            };
          }
          break;
      }

      // 枚举值验证
      if (rule.enum && !rule.enum.includes(value)) {
        return {
          field: fieldName,
          message: `${fieldName} 必须是以下值之一: ${rule.enum.join(', ')}`,
          value
        };
      }

      // 自定义验证
      if (rule.custom) {
        const customResult = rule.custom(value);
        if (customResult !== true) {
          return {
            field: fieldName,
            message: typeof customResult === 'string' ? customResult : `${fieldName} 验证失败`,
            value
          };
        }
      }
    }

    return null;
  }

  /**
   * 验证对象
   */
  private static validateObject(obj: any, schema: Record<string, ValidationRule>, prefix: string = ''): ValidationError[] {
    const errors: ValidationError[] = [];

    for (const [fieldName, rule] of Object.entries(schema)) {
      const fullName = prefix ? `${prefix}.${fieldName}` : fieldName;
      const value = obj?.[fieldName];
      
      const error = this.validateValue(value, rule, fullName);
      if (error) {
        errors.push(error);
      }
    }

    return errors;
  }

  /**
   * 验证中间件工厂函数
   */
  public static validateRequest(schema: ValidationSchema) {
    return (req: Request, res: Response, next: NextFunction): void => {
      const errors: ValidationError[] = [];

      // 验证请求体
      if (schema.body) {
        errors.push(...this.validateObject(req.body, schema.body, 'body'));
      }

      // 验证路径参数
      if (schema.params) {
        errors.push(...this.validateObject(req.params, schema.params, 'params'));
      }

      // 验证查询参数
      if (schema.query) {
        errors.push(...this.validateObject(req.query, schema.query, 'query'));
      }

      // 如果有验证错误，返回错误响应
      if (errors.length > 0) {
        logger.warn('Validation failed', {
          errors,
          body: req.body,
          params: req.params,
          query: req.query,
          ip: req.ip,
          path: req.path
        });

        res.status(400).json({
          success: false,
          error: '请求参数验证失败',
          details: errors.map(err => ({
            field: err.field,
            message: err.message
          }))
        });
        return;
      }

      // 验证通过，继续处理请求
      logger.debug('Validation passed', {
        path: req.path,
        ip: req.ip
      });

      next();
    };
  }

  /**
   * 常用验证规则
   */
  public static rules = {
    // 字符串验证规则
    string: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'string',
      ...options
    }),

    requiredString: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'string',
      required: true,
      ...options
    }),

    email: (): ValidationRule => ({
      type: 'string',
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      custom: (value: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || '邮箱格式不正确';
      }
    }),

    password: (): ValidationRule => ({
      type: 'string',
      required: true,
      minLength: 6,
      maxLength: 128,
      custom: (value: string) => {
        if (value.length < 6) return '密码长度至少6位';
        return true;
      }
    }),

    // 数字验证规则
    number: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'number',
      ...options
    }),

    positiveNumber: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'number',
      min: 0,
      ...options
    }),

    // 数组验证规则
    array: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'array',
      ...options
    }),

    nonEmptyArray: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'array',
      minLength: 1,
      ...options
    }),

    // 布尔值验证规则
    boolean: (options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'boolean',
      ...options
    }),

    // 枚举验证规则
    enum: (values: string[], options: Partial<ValidationRule> = {}): ValidationRule => ({
      type: 'string',
      enum: values,
      ...options
    }),

    // AI提供商验证
    aiProvider: (): ValidationRule => ({
      type: 'string',
      enum: ['deepseek', 'local', 'auto'],
      optional: true
    }),

    // 优先级验证
    priority: (): ValidationRule => ({
      type: 'string',
      enum: ['speed', 'quality', 'balanced'],
      optional: true
    }),

    // Base64图片验证
    base64Image: (): ValidationRule => ({
      type: 'string',
      required: true,
      custom: (value: string) => {
        if (typeof value !== 'string') return '图片数据必须是字符串';
        if (!value.trim()) return '图片数据不能为空';
        // 简单的base64格式检查
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(value.replace(/^data:image\/[a-z]+;base64,/, ''))) {
          return '图片数据必须是有效的base64格式';
        }
        return true;
      }
    }),

    // 消息数组验证
    messagesArray: (): ValidationRule => ({
      type: 'array',
      required: true,
      minLength: 1,
      custom: (messages: any[]) => {
        if (!Array.isArray(messages)) return '消息必须是数组';
        if (messages.length === 0) return '消息数组不能为空';
        
        for (let i = 0; i < messages.length; i++) {
          const msg = messages[i];
          if (!msg.role || typeof msg.role !== 'string') {
            return `消息 ${i + 1} 缺少有效的role字段`;
          }
          if (!msg.content || typeof msg.content !== 'string') {
            return `消息 ${i + 1} 缺少有效的content字段`;
          }
        }
        
        return true;
      }
    })
  };
}

/**
 * 验证中间件工厂函数的导出
 */
export function validateRequest(schema: ValidationSchema) {
  return ValidationMiddleware.validateRequest(schema);
}

export default ValidationMiddleware;