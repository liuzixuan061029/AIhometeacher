import { logger } from '../utils/logger';

export interface LocalAIResponse {
  success: boolean;
  answer: string;
  confidence?: number;
}

export class LocalAIService {
  private knowledgeBase: Map<string, any> = new Map();
  private mathPatterns: RegExp[] = [
    /计算|求|解|算/g,
    /方程|不等式|函数/g,
    /几何|图形|角度|面积|体积/g,
    /微积分|导数|积分|极限/g,
    /概率|统计|平均数|方差/g,
    /数列|等差|等比|通项/g
  ];

  constructor() {
    this.initializeKnowledgeBase();
  }

  private initializeKnowledgeBase(): void {
    // 数学知识库
    this.knowledgeBase.set('math', {
      formulas: {
        '二次方程': 'ax² + bx + c = 0，解为 x = (-b ± √(b²-4ac)) / 2a',
        '勾股定理': 'a² + b² = c²',
        '圆面积': 'S = πr²',
        '圆周长': 'C = 2πr',
        '三角形面积': 'S = ½ × 底 × 高',
        '球体积': 'V = (4/3)πr³',
        '球表面积': 'S = 4πr²'
      },
      concepts: {
        '导数': '函数在某点的瞬时变化率，几何意义是切线斜率',
        '积分': '微分的逆运算，几何意义是曲线下面积',
        '概率': '事件发生可能性的度量，取值范围[0,1]',
        '方差': '数据离散程度的度量，方差越小数据越集中'
      }
    });

    // 通用知识库
    this.knowledgeBase.set('general', {
      greetings: ['你好！我是你的AI家教，很高兴为你服务！', '嗨！有什么可以帮助你的吗？', '你好！让我们一起学习吧！'],
      encouragements: ['你做得很棒！', '继续努力，你一定可以的！', '很好！让我们继续前进！'],
      subjects: ['数学', '物理', '化学', '生物', '历史', '地理', '语文', '英语']
    });
  }

  public async processQuestion(question: string): Promise<LocalAIResponse> {
    try {
      // 极简处理，确保快速响应
      const cleanQuestion = question.trim().toLowerCase();
      
      // 快速检测问题类型
      let answer = '';
      let confidence = 0.8;

      // 问候检测 - 最快响应
      if (/你好|嗨|hello|hi|您好/g.test(cleanQuestion)) {
        answer = '你好！我是你的AI家教，很高兴为你服务！有什么可以帮助你的吗？';
        confidence = 0.95;
      }
      // 简单计算检测
      else if (/[\+\-\*\/]/.test(cleanQuestion)) {
        try {
          const result = this.safeEval(cleanQuestion);
          if (!isNaN(result)) {
            answer = `计算结果：${result}`;
            confidence = 0.9;
          } else {
            answer = '这是一个计算问题，但我无法解析表达式。请检查输入格式。';
            confidence = 0.7;
          }
        } catch {
          answer = '这是一个计算问题，但我无法解析表达式。请检查输入格式。';
          confidence = 0.7;
        }
      }
      // 默认回答
      else {
        answer = '我是你的AI家教助手！我可以帮助你解答数学问题、解释概念、制定学习计划等。请告诉我你想学习什么？';
        confidence = 0.7;
      }

      logger.info('Local AI processed question', { question: question.substring(0, 30), answerLength: answer.length });
      
      return {
        success: true,
        answer,
        confidence
      };

    } catch (error) {
      logger.error('Local AI processing error', { error: error as Error, question: question.substring(0, 30) });
      return {
        success: false,
        answer: '抱歉，我暂时无法回答这个问题。请稍后再试。'
      };
    }
  }

  private detectQuestionType(question: string): string {
    // 二次方程检测（特定数学问题）- 优先级最高
    if (/x[²2]|x\^2/.test(question) && /=\s*0/.test(question)) {
      return 'math';
    }
    
    // 问候检测
    if (/你好|嗨|hello|hi|您好/g.test(question)) {
      return 'greeting';
    }

    // 概念解释检测
    if (/什么是|解释|定义|意思|原理/g.test(question)) {
      return 'concept';
    }

    // 数学问题检测 - 包含方程的优先级更高
    if (/方程|不等式|函数|几何|图形|角度|面积|体积|微积分|导数|积分|极限|概率|统计|平均数|方差|数列|等差|等比|通项|解方程|求根|求解/g.test(question)) {
      return 'math';
    }

    // 计算检测（但要排除方程和数学关键词）
    if (/[\+\-\*\/\=]|计算|求值|等于/g.test(question) &&
        !/x[²2]|x\^2|方程|不等式|函数|几何|图形|角度|面积|体积|微积分|导数|积分|极限|概率|统计|平均数|方差|数列|等差|等比|通项|解方程|求根|求解/g.test(question)) {
      return 'calculation';
    }

    return 'general';
  }

  private solveQuadraticEquation(question: string): string {
    // 快速二次方程求解
    const quadraticPatterns = [
      /([+-]?\d*\.?\d*)\s*x[²2]\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/,
      /([+-]?\d*\.?\d*)\s*x\^2\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/,
      /x[²2]\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/,
      /x\^2\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/
    ];
    
    for (const pattern of quadraticPatterns) {
      const quadraticMatch = question.match(pattern);
      if (quadraticMatch) {
        let a, b, c;
        
        if (quadraticMatch[1]) {
          // 完整的 ax² + bx + c = 0 形式
          a = parseFloat(quadraticMatch[1].replace(/\s/g, '')) || 1;
          b = parseFloat(quadraticMatch[2].replace(/\s/g, '').replace('+', '')) || 0;
          c = parseFloat(quadraticMatch[3].replace(/\s/g, '').replace('+', '')) || 0;
        } else {
          // x² + bx + c = 0 形式（a=1）
          a = 1;
          b = parseFloat(quadraticMatch[1].replace(/\s/g, '').replace('+', '')) || 0;
          c = parseFloat(quadraticMatch[2].replace(/\s/g, '').replace('+', '')) || 0;
        }
        
        const discriminant = b * b - 4 * a * c;
        if (discriminant >= 0) {
          const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
          const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
          return `🔢 二次方程求解：\n\n方程：${a}x² + ${b}x + ${c} = 0\n\n📐 解题步骤：\n1. 识别系数：a = ${a}, b = ${b}, c = ${c}\n2. 计算判别式：Δ = b² - 4ac = ${b}² - 4×${a}×${c} = ${discriminant}\n3. 应用求根公式：x = (-b ± √Δ) / 2a\n4. 计算结果：\n   • x₁ = (-${b} + √${discriminant}) / ${2*a} = ${x1.toFixed(2)}\n   • x₂ = (-${b} - √${discriminant}) / ${2*a} = ${x2.toFixed(2)}\n\n✅ 答案：x₁ = ${x1.toFixed(2)}, x₂ = ${x2.toFixed(2)}`;
        } else {
          return `🔢 二次方程求解：\n\n方程：${a}x² + ${b}x + ${c} = 0\n\n📐 解题步骤：\n1. 识别系数：a = ${a}, b = ${b}, c = ${c}\n2. 计算判别式：Δ = b² - 4ac = ${b}² - 4×${a}×${c} = ${discriminant}\n3. 因为判别式 < 0，方程无实数解\n\n✅ 答案：此方程在实数范围内无解`;
        }
      }
    }
    
    return '这是一个二次方程问题，但我无法解析具体的方程式。请提供完整的方程式，如：x² + 5x + 6 = 0';
  }

  private solveMathProblem(question: string): string {
    const mathKB = this.knowledgeBase.get('math');
    
    // 尝试解析具体的数学问题
    const lowerQuestion = question.toLowerCase();
    
    // 二次方程求解 - 支持多种格式
    const quadraticPatterns = [
      /([+-]?\d*\.?\d*)\s*x[²2]\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/,
      /([+-]?\d*\.?\d*)\s*x\^2\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/,
      /x[²2]\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/,
      /x\^2\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)\s*=\s*0/
    ];
    
    for (const pattern of quadraticPatterns) {
      const quadraticMatch = question.match(pattern);
      if (quadraticMatch) {
        let a, b, c;
        
        if (quadraticMatch[1]) {
          // 完整的 ax² + bx + c = 0 形式
          a = parseFloat(quadraticMatch[1].replace(/\s/g, '')) || 1;
          b = parseFloat(quadraticMatch[2].replace(/\s/g, '').replace('+', '')) || 0;
          c = parseFloat(quadraticMatch[3].replace(/\s/g, '').replace('+', '')) || 0;
        } else {
          // x² + bx + c = 0 形式（a=1）
          a = 1;
          b = parseFloat(quadraticMatch[1].replace(/\s/g, '').replace('+', '')) || 0;
          c = parseFloat(quadraticMatch[2].replace(/\s/g, '').replace('+', '')) || 0;
        }
        
        const discriminant = b * b - 4 * a * c;
        if (discriminant >= 0) {
          const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
          const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
          return `🔢 二次方程求解：\n\n方程：${a}x² + ${b}x + ${c} = 0\n\n📐 解题步骤：\n1. 识别系数：a = ${a}, b = ${b}, c = ${c}\n2. 计算判别式：Δ = b² - 4ac = ${b}² - 4×${a}×${c} = ${discriminant}\n3. 应用求根公式：x = (-b ± √Δ) / 2a\n4. 计算结果：\n   • x₁ = (-${b} + √${discriminant}) / ${2*a} = ${x1.toFixed(2)}\n   • x₂ = (-${b} - √${discriminant}) / ${2*a} = ${x2.toFixed(2)}\n\n✅ 答案：x₁ = ${x1.toFixed(2)}, x₂ = ${x2.toFixed(2)}`;
        } else {
          return `🔢 二次方程求解：\n\n方程：${a}x² + ${b}x + ${c} = 0\n\n📐 解题步骤：\n1. 识别系数：a = ${a}, b = ${b}, c = ${c}\n2. 计算判别式：Δ = b² - 4ac = ${b}² - 4×${a}×${c} = ${discriminant}\n3. 因为判别式 < 0，方程无实数解\n\n✅ 答案：此方程在实数范围内无解`;
        }
      }
    }
    
    // 简单计算
    const calcMatch = question.match(/计算|求值|等于|算/);
    if (calcMatch) {
      const expression = question.match(/[\d\+\-\*\/\(\)\.\^]+/);
      if (expression) {
        try {
          const expr = expression[0].replace(/\^/g, '**');
          const result = this.safeEval(expr);
          if (!isNaN(result)) {
            return `🧮 计算结果：\n\n${expression[0]} = ${result}\n\n📝 计算过程：\n1. 分析表达式\n2. 按照运算优先级计算\n3. 得出最终结果\n\n✅ 答案：${result}`;
          }
        } catch (error) {
          // 如果计算失败，继续下面的逻辑
        }
      }
    }
    
    // 检测特定数学概念
    for (const [concept, formula] of Object.entries(mathKB.formulas)) {
      if (question.includes(concept)) {
        return `${concept}的公式是：${formula}\n\n让我为你详细解释：\n1. 首先，确定已知条件\n2. 然后，代入相应的数值\n3. 最后，计算出结果\n\n你能告诉我具体的题目吗？我会为你一步步解答。`;
      }
    }

    // 通用数学解答模板
    return `这是一个数学问题！让我来帮你分析：\n\n📚 解题步骤：\n1. 仔细阅读题目，理解题意\n2. 确定解题所需的知识点和公式\n3. 列出已知条件和要求解的内容\n4. 选择合适的解题方法\n5. 逐步计算并验证结果\n\n🔍 常用数学公式：\n• 二次方程：x = (-b ± √(b²-4ac)) / 2a\n• 勾股定理：a² + b² = c²\n• 圆面积：S = πr²\n\n请提供具体的题目，我会为你详细解答！`;
  }

  private explainConcept(question: string): string {
    const mathKB = this.knowledgeBase.get('math');
    
    // 检测特定概念
    for (const [concept, explanation] of Object.entries(mathKB.concepts)) {
      if (question.includes(concept)) {
        return `📖 ${concept}的解释：\n\n${explanation}\n\n💡 深入理解：\n• 这个概念在实际中有什么应用？\n• 它与其他概念有什么联系？\n• 有哪些常见的误区需要注意？\n\n你想了解哪个方面呢？`;
      }
    }

    return `🤔 你想了解一个概念！让我来帮你解释：\n\n📚 学习方法：\n1. 理解基本定义\n2. 掌握核心特征\n3. 了解实际应用\n4. 练习相关题目\n\n请告诉我你想了解的具体概念，我会为你详细解释！`;
  }

  private performCalculation(question: string): string {
    // 尝试提取数学表达式
    const mathExpression = question.match(/[\d\+\-\*\/\(\)\.\^\s]+/);
    
    if (mathExpression) {
      try {
        // 安全的数学表达式计算
        const expression = mathExpression[0].replace(/\^/g, '**');
        const result = this.safeEval(expression);
        
        if (!isNaN(result)) {
          return `🧮 计算结果：\n\n${expression} = ${result}\n\n📝 计算步骤：\n1. 分析表达式\n2. 按照运算优先级计算\n3. 得出最终结果\n\n✅ 答案：${result}`;
        }
      } catch (error) {
        logger.warn('Math expression evaluation failed', { expression: mathExpression[0], error });
      }
    }

    return `🔢 这是一个计算题！让我来帮你：\n\n📐 计算要点：\n• 注意运算优先级：括号 > 乘除 > 加减\n• 仔细检查数字和符号\n• 验证计算结果的合理性\n\n请提供具体的计算题目，我会为你详细解答！`;
  }

  private safeEval(expression: string): number {
    // 只允许数字和基本运算符
    if (!/^[\d\+\-\*\/\(\)\.\s]+$/.test(expression)) {
      return NaN;
    }
    
    try {
      // 使用Function构造函数而不是eval，更安全
      return Function(`"use strict"; return (${expression})`)();
    } catch {
      return NaN;
    }
  }

  private generateGeneralResponse(question: string): string {
    // 检测学科
    const subjects = this.knowledgeBase.get('general').subjects;
    const detectedSubject = subjects.find(subject => question.includes(subject));
    
    if (detectedSubject) {
      return `📚 我看到你对${detectedSubject}感兴趣！\n\n💡 学习建议：\n1. 制定学习计划，循序渐进\n2. 理论联系实际，多做练习\n3. 及时总结归纳，建立知识体系\n4. 遇到问题及时请教\n\n关于${detectedSubject}的具体问题，我很乐意为你解答！`;
    }

    return `🤖 我是你的AI家教助手！\n\n🎯 我可以帮助你：\n• 解答数学问题\n• 解释科学概念\n• 制定学习计划\n• 提供学习建议\n• 解答各科疑问\n\n📖 请告诉我你想学习什么，我会尽力帮助你！`;
  }

  private getRandomResponse(category: string, type: string): string {
    const responses = this.knowledgeBase.get(category)[type];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  public async processImageWithText(imageText: string): Promise<LocalAIResponse> {
    try {
      // 分析图片中的文本内容
      const analysis = this.analyzeImageText(imageText);
      
      logger.info('Local AI processed image', { imageText, analysis });
      
      return {
        success: true,
        answer: analysis,
        confidence: 0.8
      };

    } catch (error) {
      logger.error('Local AI image processing error', { error, imageText });
      return {
        success: false,
        answer: '抱歉，我无法识别这张图片的内容。请尝试提供更清晰的图片或文字描述。'
      };
    }
  }

  private analyzeImageText(text: string): string {
    // 检测是否包含数学内容
    if (this.mathPatterns.some(pattern => pattern.test(text))) {
      return `📸 我在图片中发现了数学内容！\n\n识别到的内容：${text}\n\n🔍 分析：\n这看起来像一个数学问题。让我来帮你分析：\n1. 识别题目类型\n2. 确定解题方法\n3. 提供详细解答\n\n请告诉我你想要什么样的帮助！`;
    }

    return `📷 图片内容分析：\n\n识别到的文字：${text}\n\n💡 建议：\n• 如果这是学习资料，我可以帮你解释相关概念\n• 如果这是题目，我可以为你提供解答思路\n• 如果需要更详细的分析，请提供更多背景信息\n\n你想了解什么呢？`;
  }
}