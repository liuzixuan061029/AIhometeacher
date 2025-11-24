import { logger } from '../utils/logger';
import { questionAnalysisService, QuestionAnalysis } from './questionAnalysisService';
import { knowledgeGraphService, SearchResult } from './knowledgeGraphService';
import { deepseekService } from './deepseekService';

export interface PersonalizedAnswer {
  id: string;
  question: string;
  answer: string;
  confidence: number;
  analysis: QuestionAnalysis;
  knowledgeContext: SearchResult;
  personalization: {
    tone: string;
    complexity: 'simple' | 'moderate' | 'detailed';
    examples: string[];
    analogies: string[];
    learningPath: string[];
  };
  metadata: {
    responseTime: number;
    sources: string[];
    difficulty: 'easy' | 'medium' | 'hard';
    subject: string;
    relatedTopics: string[];
  };
  timestamp: Date;
}

export interface AnswerGenerationOptions {
  userLevel?: 'beginner' | 'intermediate' | 'advanced';
  preferredTone?: 'friendly' | 'professional' | 'encouraging' | 'strict';
  includeExamples?: boolean;
  includeAnalogies?: boolean;
  includeLearningPath?: boolean;
  maxLength?: number;
  language?: 'zh' | 'en';
}

class IntelligentAnswerService {
  private readonly DEFAULT_OPTIONS: AnswerGenerationOptions = {
    userLevel: 'intermediate',
    preferredTone: 'friendly',
    includeExamples: true,
    includeAnalogies: true,
    includeLearningPath: true,
    maxLength: 500,
    language: 'zh'
  };

  /**
   * 生成个性化回答
   */
  async generatePersonalizedAnswer(
    question: string,
    options: Partial<AnswerGenerationOptions> = {}
  ): Promise<PersonalizedAnswer> {
    const startTime = Date.now();
    const mergedOptions = { ...this.DEFAULT_OPTIONS, ...options };

    try {
      logger.info('Starting personalized answer generation', {
        question,
        options: mergedOptions,
        timestamp: new Date().toISOString()
      });

      // 1. 分析问题
      const analysisResult = await questionAnalysisService.analyzeQuestion(question);
      if (!analysisResult.success || !analysisResult.analysis) {
        throw new Error('问题分析失败');
      }

      const analysis = analysisResult.analysis;

      // 2. 搜索相关知识
      const knowledgeContext = await knowledgeGraphService.searchKnowledge(
        question,
        analysis.subject
      );

      // 3. 生成基础回答
      const baseAnswer = await this.generateBaseAnswer(question, analysis, knowledgeContext, mergedOptions);

      // 4. 个性化处理
      const personalizedAnswer = await this.personalizeAnswer(
        baseAnswer,
        analysis,
        knowledgeContext,
        mergedOptions
      );

      // 5. 构建最终回答
      const finalAnswer: PersonalizedAnswer = {
        id: `answer_${Date.now()}`,
        question,
        answer: personalizedAnswer.content,
        confidence: this.calculateOverallConfidence(analysis, knowledgeContext),
        analysis,
        knowledgeContext,
        personalization: personalizedAnswer.metadata,
        metadata: {
          responseTime: Date.now() - startTime,
          sources: this.extractSources(knowledgeContext),
          difficulty: analysis.difficulty,
          subject: analysis.subject,
          relatedTopics: this.extractRelatedTopics(knowledgeContext)
        },
        timestamp: new Date()
      };

      logger.info('Personalized answer generated successfully', {
        answerId: finalAnswer.id,
        confidence: finalAnswer.confidence,
        responseTime: finalAnswer.metadata.responseTime,
        subject: finalAnswer.metadata.subject,
        timestamp: finalAnswer.timestamp.toISOString()
      });

      return finalAnswer;
    } catch (error) {
      logger.error('Failed to generate personalized answer', {
        error: error instanceof Error ? error.message : 'Unknown error',
        question,
        options: mergedOptions,
        timestamp: new Date().toISOString()
      });

      // 直接生成简单的回退回答，避免任何可能的循环调用
      return this.generateSimpleFallbackAnswer(question, mergedOptions, startTime);
    }
  }

  /**
   * 生成基础回答
   */
  private async generateBaseAnswer(
    question: string,
    analysis: QuestionAnalysis,
    knowledgeContext: SearchResult,
    options: AnswerGenerationOptions
  ): Promise<{ content: string; type: string }> {
    try {
      // 构建上下文提示
      const contextPrompt = this.buildContextPrompt(analysis, knowledgeContext, options);

      // 使用DeepSeek生成回答
      const response = await deepseekService.chat([
        {
          role: 'system',
          content: contextPrompt
        },
        {
          role: 'user',
          content: question
        }
      ], {
        maxTokens: options.maxLength || 500,
        temperature: 0.7
      });

      return {
        content: response.choices[0]?.message?.content || '抱歉，我无法生成回答。',
        type: analysis.intent
      };
    } catch (error) {
      logger.error('Failed to generate base answer', {
        error: error instanceof Error ? error.message : 'Unknown error',
        question,
        timestamp: new Date().toISOString()
      });

      // 直接生成简单的回退回答，避免任何可能的循环调用
      const fallbackContent = this.generateSimpleFallbackContent(analysis, knowledgeContext, options);
      return {
        content: fallbackContent,
        type: analysis.intent
      };
    }
  }

  /**
   * 构建上下文提示
   */
  private buildContextPrompt(
    analysis: QuestionAnalysis,
    knowledgeContext: SearchResult,
    options: AnswerGenerationOptions
  ): string {
    const { userLevel, preferredTone, language } = options;
    const { subject, intent, questionType, entities, keywords, context, complexity, ambiguity } = analysis;
    
    // 深度分析问题特征
    const questionFeatures = this.analyzeQuestionFeatures(analysis, knowledgeContext);
    
    // 根据学科和问题类型构建专门的提示
    let prompt = `你是一个专业的AI家教，专门教授${subject}相关知识。`;
    
    // 根据语气调整角色设定
    const tonePersonalities = {
      friendly: '你是一个亲切友好的老师，善于用生动有趣的方式解释复杂概念，语言轻松活泼。',
      professional: '你是一个严谨专业的老师，注重准确性和逻辑性，回答条理清晰，论证严谨。',
      encouraging: '你是一个充满热情的老师，善于鼓励学生，激发学习兴趣，经常给予积极反馈。',
      strict: '你是一个严格要求的老师，注重细节和规范性，确保学生完全理解，不放过任何知识点。'
    };
    prompt += tonePersonalities[preferredTone!];
    
    // 根据用户水平调整解释深度
    const levelGuidance = {
      beginner: '请用最简单易懂的语言解释，避免使用专业术语，多用生活化的例子和类比。确保每个概念都有具体解释。',
      intermediate: '可以使用适当的专业术语，但需要解释清楚。可以涉及一些深入的概念，但要注意循序渐进。提供一定的理论背景。',
      advanced: '可以使用专业术语，可以深入讨论复杂概念，包括相关的前沿知识和研究进展。可以涉及争议性问题和不同观点。'
    };
    prompt += levelGuidance[userLevel!];
    
    // 深度问题分析
    prompt += `\n\n深度问题分析：\n`;
    prompt += `- 学科领域：${subject}\n`;
    prompt += `- 问题意图：${this.getIntentDescription(intent)}\n`;
    prompt += `- 问题类型：${this.getQuestionTypeDescription(questionType)}\n`;
    prompt += `- 问题复杂度：${complexity}/5\n`;
    
    // 添加问题特征分析
    if (questionFeatures.hasSpecificScenario) {
      prompt += `- 包含具体场景：是\n`;
    }
    if (questionFeatures.hasNumericalData) {
      prompt += `- 包含数值数据：是\n`;
    }
    if (questionFeatures.requiresStepByStep) {
      prompt += `- 需要步骤解答：是\n`;
    }
    if (questionFeatures.hasComparativeElements) {
      prompt += `- 包含比较元素：是\n`;
    }
    
    // 添加实体信息
    if (entities.length > 0) {
      prompt += `- 识别到的关键信息：${entities.map(e => `${e.type}(${e.value})`).join('、')}\n`;
    }
    
    // 添加关键词
    if (keywords.length > 0) {
      prompt += `- 关键概念：${keywords.join('、')}\n`;
    }
    
    // 添加上下文信息
    if (context) {
      prompt += `- 问题上下文：${context}\n`;
    }
    
    // 添加歧义信息
    if (ambiguity.length > 0) {
      prompt += `- 潜在歧义：${ambiguity.join('、')}\n`;
    }
    
    // 知识上下文增强
    if (knowledgeContext.nodes.length > 0) {
      prompt += `\n相关知识背景：\n`;
      knowledgeContext.nodes.slice(0, 3).forEach((node, index) => {
        prompt += `${index + 1}. ${node.name}：${node.description}\n`;
        if (node.examples && node.examples.length > 0) {
          prompt += `   相关例子：${node.examples.slice(0, 2).join('；')}\n`;
        }
        if (node.formulas && node.formulas.length > 0) {
          prompt += `   相关公式：${node.formulas.slice(0, 2).join('；')}\n`;
        }
      });
    }
    
    // 根据学科和问题类型的专门指导
    prompt += `\n${this.getEnhancedSubjectSpecificGuidance(subject, questionType, intent, questionFeatures)}`;
    
    // 回答要求增强
    prompt += `\n回答要求：\n`;
    prompt += `1. 针对${subject}领域的特点，提供专业且准确的回答\n`;
    prompt += `2. 根据${userLevel}水平调整解释深度和术语使用\n`;
    prompt += `3. 使用${preferredTone}的语气风格，保持一致性和连贯性\n`;
    prompt += `4. 回答要具体、有针对性，直接解决用户问题，避免泛泛而谈\n`;
    prompt += `5. 长度控制在${options.maxLength}字以内，确保信息密度\n`;
    
    if (options.includeExamples) {
      prompt += `6. 提供${subject}领域的具体实例和应用场景，确保例子与问题高度相关\n`;
    }
    
    if (options.includeAnalogies) {
      prompt += `7. 使用生动贴切的比喻帮助理解抽象概念，比喻要准确且易于理解\n`;
    }
    
    if (options.includeLearningPath) {
      prompt += `8. 如果适合，提供相关的学习建议和进阶方向，建议要具体可行\n`;
    }
    
    // 特殊要求
    prompt += `\n特殊要求：\n`;
    prompt += `- 避免使用模板化语言，确保每个回答都是独特的\n`;
    prompt += `- 根据问题的具体特征调整回答结构\n`;
    prompt += `- 如果问题有歧义，先澄清再回答\n`;
    prompt += `- 确保回答的逻辑性和连贯性\n`;
    
    prompt += `\n请直接回答问题，确保内容准确、有针对性、体现专业性。`;
    
    return prompt;
  }

  /**
   * 获取意图描述
   */
  private getIntentDescription(intent: string): string {
    const intentDescriptions = {
      calculation: '需要计算或求解具体数值',
      definition: '需要解释概念的定义和含义',
      comparison: '需要比较不同概念的异同',
      application: '需要说明如何应用理论或方法',
      analysis: '需要深入分析原理或机制',
      concept: '需要理解基本概念和原理'
    };
    return intentDescriptions[intent as keyof typeof intentDescriptions] || '需要解答相关问题';
  }

  /**
   * 获取问题类型描述
   */
  private getQuestionTypeDescription(questionType: string): string {
    const typeDescriptions = {
      calculation: '计算类问题，需要数学运算和公式应用',
      concept: '概念类问题，需要理解基本定义和原理',
      definition: '定义类问题，需要解释术语含义',
      comparison: '比较类问题，需要分析异同点',
      application: '应用类问题，需要理论联系实际',
      analysis: '分析类问题，需要深入探讨机制和原理'
    };
    return typeDescriptions[questionType as keyof typeof typeDescriptions] || '综合性问题';
  }

  /**
   * 获取学科特定指导
   */
  private getSubjectSpecificGuidance(subject: string, questionType: string, intent: string): string {
    const guidance: string[] = [];
    
    // 数学学科指导
    if (subject === '数学') {
      guidance.push('数学回答要求逻辑清晰，步骤完整。');
      if (questionType === 'calculation') {
        guidance.push('计算问题要展示详细步骤，说明使用的公式和原理。');
      }
      if (questionType === 'concept' || questionType === 'definition') {
        guidance.push('概念解释要包含定义、性质、几何意义或应用场景。');
      }
    }
    
    // 物理学科指导
    else if (subject === '物理') {
      guidance.push('物理回答要注重原理分析和实际应用。');
      if (questionType === 'calculation') {
        guidance.push('计算要明确物理情景，选择合适的物理定律，注意单位换算。');
      }
      guidance.push('适当联系生活实例，说明物理现象的原理。');
    }
    
    // 化学学科指导
    else if (subject === '化学') {
      guidance.push('化学回答要注重反应机理和物质性质。');
      if (intent === 'definition' || questionType === 'concept') {
        guidance.push('概念解释要包含结构特点、化学性质和反应规律。');
      }
      guidance.push('可以联系实际应用，如工业生产或日常生活。');
    }
    
    // 生物学科指导
    else if (subject === '生物') {
      guidance.push('生物回答要注重生命现象的解释和机制。');
      if (questionType === 'concept' || questionType === 'definition') {
        guidance.push('概念解释要包含结构特点、生理功能和生态意义。');
      }
      guidance.push('适当联系进化观点和生态系统的整体性。');
    }
    
    // 编程学科指导
    else if (subject === '编程') {
      guidance.push('编程回答要注重算法思路和代码实现。');
      if (questionType === 'application') {
        guidance.push('应用问题要提供具体的代码示例和实现步骤。');
      }
      guidance.push('注意代码的可读性和效率，考虑边界条件。');
    }
    
    // 通用指导
    else {
      guidance.push('回答要准确、清晰、有条理。');
      guidance.push('注重逻辑性和实用性。');
    }
    
    return guidance.join('\n');
  }

  /**
   * 分析问题特征
   */
  private analyzeQuestionFeatures(
    analysis: QuestionAnalysis,
    knowledgeContext: SearchResult
  ): {
    hasSpecificScenario: boolean;
    hasNumericalData: boolean;
    requiresStepByStep: boolean;
    hasComparativeElements: boolean;
    requiresVisualization: boolean;
    hasPracticalApplication: boolean;
  } {
    const { questionType, entities, keywords, context } = analysis;
    
    // 检查是否包含具体场景
    const hasSpecificScenario = !!(context &&
      (context.includes('场景') || context.includes('情况') || context.includes('例子')));
    
    // 检查是否包含数值数据
    const hasNumericalData = entities.some(e => e.type === 'number') ||
      keywords.some(k => /\d+/.test(k));
    
    // 检查是否需要步骤解答
    const requiresStepByStep = questionType === 'calculation' ||
      questionType === 'application' ||
      keywords.some(k => ['步骤', '过程', '方法', '如何'].includes(k));
    
    // 检查是否包含比较元素
    const hasComparativeElements = questionType === 'comparison' ||
      keywords.some(k => ['比较', '区别', '差异', '相同', '不同'].includes(k));
    
    // 检查是否需要可视化
    const requiresVisualization = keywords.some(k =>
      ['图形', '图像', '图表', '几何', '立体', '平面'].includes(k)) ||
      analysis.subject === '几何';
    
    // 检查是否有实际应用
    const hasPracticalApplication = knowledgeContext.nodes.some(node =>
      node.applications && node.applications.length > 0) ||
      keywords.some(k => ['应用', '实际', '生活', '工程'].includes(k));
    
    return {
      hasSpecificScenario,
      hasNumericalData,
      requiresStepByStep,
      hasComparativeElements,
      requiresVisualization,
      hasPracticalApplication
    };
  }

  /**
   * 获取增强的学科特定指导
   */
  private getEnhancedSubjectSpecificGuidance(
    subject: string,
    questionType: string,
    intent: string,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>
  ): string {
    const guidance: string[] = [];
    
    // 数学学科指导
    if (subject === '数学') {
      guidance.push('数学回答要求逻辑清晰，步骤完整，推导严谨。');
      
      if (features.requiresStepByStep) {
        guidance.push('计算问题要展示详细步骤，说明使用的公式和原理，确保每一步都有理有据。');
      }
      
      if (questionType === 'concept' || questionType === 'definition') {
        guidance.push('概念解释要包含定义、性质、几何意义或应用场景，可以配以简单例子。');
      }
      
      if (features.hasComparativeElements) {
        guidance.push('比较类问题要从多个维度分析，找出相同点和不同点，可以用表格形式呈现。');
      }
      
      if (features.requiresVisualization) {
        guidance.push('几何问题要描述图形特征，可以建议作图辅助理解，注意空间想象。');
      }
    }
    
    // 物理学科指导
    else if (subject === '物理') {
      guidance.push('物理回答要注重原理分析和实际应用，强调物理意义。');
      
      if (features.requiresStepByStep) {
        guidance.push('计算要明确物理情景，选择合适的物理定律，注意单位换算和物理量的含义。');
      }
      
      if (features.hasNumericalData) {
        guidance.push('处理数值问题要注意有效数字和单位，分析数量级和物理意义。');
      }
      
      guidance.push('适当联系生活实例，说明物理现象的原理和应用。');
      
      if (features.hasPracticalApplication) {
        guidance.push('强调物理原理在工程技术中的应用，展示物理学的重要性和实用性。');
      }
    }
    
    // 化学学科指导
    else if (subject === '化学') {
      guidance.push('化学回答要注重反应机理和物质性质，强调结构和性质的关系。');
      
      if (intent === 'definition' || questionType === 'concept') {
        guidance.push('概念解释要包含结构特点、化学性质和反应规律，可以联系周期表规律。');
      }
      
      if (features.requiresStepByStep) {
        guidance.push('化学计算要注意化学计量关系，配平化学方程式，考虑反应条件的影响。');
      }
      
      if (features.hasPracticalApplication) {
        guidance.push('联系实际应用，如工业生产、日常生活或环境保护，展示化学的实用性。');
      }
    }
    
    // 生物学科指导
    else if (subject === '生物') {
      guidance.push('生物回答要注重生命现象的解释和机制，强调结构和功能的统一。');
      
      if (questionType === 'concept' || questionType === 'definition') {
        guidance.push('概念解释要包含结构特点、生理功能和生态意义，可以联系进化观点。');
      }
      
      if (features.hasComparativeElements) {
        guidance.push('比较不同生物体或生命过程时，要从结构和功能两个维度分析。');
      }
      
      guidance.push('适当联系进化观点和生态系统的整体性，展示生命的复杂性。');
    }
    
    // 编程学科指导
    else if (subject === '编程') {
      guidance.push('编程回答要注重算法思路和代码实现，强调逻辑性和效率。');
      
      if (questionType === 'application') {
        guidance.push('应用问题要提供具体的代码示例和实现步骤，注意代码的可读性和健壮性。');
      }
      
      if (features.requiresStepByStep) {
        guidance.push('算法问题要分析时间复杂度和空间复杂度，考虑边界条件和异常处理。');
      }
      
      guidance.push('注意代码的可读性和效率，考虑不同编程语言的特点和优势。');
    }
    
    // 通用指导
    else {
      guidance.push('回答要准确、清晰、有条理，注重逻辑性和实用性。');
    }
    
    // 基于特征的通用指导
    if (features.hasSpecificScenario) {
      guidance.push('针对具体场景进行分析，提供情境化的解释和解决方案。');
    }
    
    if (features.hasNumericalData) {
      guidance.push('处理数值时要精确，注意单位和数量级，分析数据的物理或实际意义。');
    }
    
    return guidance.join('\n');
  }

  /**
   * 个性化回答处理
   */
  private async personalizeAnswer(
    baseAnswer: { content: string; type: string },
    analysis: QuestionAnalysis,
    knowledgeContext: SearchResult,
    options: AnswerGenerationOptions
  ): Promise<{ content: string; metadata: any }> {
    let personalizedContent = baseAnswer.content;
    const metadata = {
      tone: options.preferredTone!,
      complexity: this.determineComplexity(analysis, options),
      examples: [] as string[],
      analogies: [] as string[],
      learningPath: [] as string[]
    };

    // 添加例子
    if (options.includeExamples && knowledgeContext.nodes.length > 0) {
      const examples = this.generateExamples(analysis, knowledgeContext);
      metadata.examples = examples;
      if (examples.length > 0) {
        personalizedContent += '\n\n例子：\n' + examples.map((ex, i) => `${i + 1}. ${ex}`).join('\n');
      }
    }

    // 添加比喻
    if (options.includeAnalogies) {
      const analogies = this.generateAnalogies(analysis, knowledgeContext);
      metadata.analogies = analogies;
      if (analogies.length > 0) {
        personalizedContent += '\n\n比喻：\n' + analogies.map((ana, i) => `${i + 1}. ${ana}`).join('\n');
      }
    }

    // 添加学习路径
    if (options.includeLearningPath && knowledgeContext.paths && knowledgeContext.paths.length > 0) {
      const learningPath = knowledgeContext.paths.slice(0, 3).map(path => path.description);
      metadata.learningPath = learningPath;
      if (learningPath.length > 0) {
        personalizedContent += '\n\n学习建议：\n' + learningPath.map((path, i) => `${i + 1}. ${path}`).join('\n');
      }
    }

    // 调整语气
    personalizedContent = this.adjustTone(personalizedContent, options.preferredTone!);

    return {
      content: personalizedContent,
      metadata
    };
  }

  /**
   * 生成例子
   */
  private generateExamples(analysis: QuestionAnalysis, knowledgeContext: SearchResult): string[] {
    const examples: string[] = [];
    
    // 从知识图谱中提取例子
    for (const node of knowledgeContext.nodes) {
      if (node.examples && node.examples.length > 0) {
        examples.push(...node.examples.slice(0, 2));
      }
    }

    // 基于问题类型生成特定例子
    switch (analysis.questionType) {
      case 'calculation':
        if (analysis.subject === '数学') {
          examples.push('例如：对于方程 2x + 3 = 7，解为 x = 2');
        } else if (analysis.subject === '物理') {
          examples.push('例如：计算质量为2kg的物体在10N力作用下的加速度');
        }
        break;
      case 'concept':
        if (analysis.subject === '数学') {
          examples.push('例如：函数 f(x) = x² 是一个二次函数');
        } else if (analysis.subject === '物理') {
          examples.push('例如：牛顿第一定律描述了物体在不受外力时的运动状态');
        }
        break;
    }

    return examples.slice(0, 3); // 最多返回3个例子
  }

  /**
   * 生成比喻
   */
  private generateAnalogies(analysis: QuestionAnalysis, knowledgeContext: SearchResult): string[] {
    const analogies: string[] = [];
    
    // 基于学科和问题类型生成比喻
    if (analysis.subject === '数学') {
      if (analysis.questionType === 'calculation') {
        analogies.push('解方程就像开锁，需要找到正确的钥匙（解）');
      } else if (analysis.questionType === 'concept') {
        analogies.push('函数就像一台机器，输入一个值，输出一个对应的值');
      }
    } else if (analysis.subject === '物理') {
      if (analysis.questionType === 'calculation') {
        analogies.push('物理公式就像食谱，按照步骤操作就能得到结果');
      } else if (analysis.questionType === 'concept') {
        analogies.push('能量就像金钱，可以从一种形式转换成另一种形式，但总量保持不变');
      }
    } else if (analysis.subject === '化学') {
      analogies.push('化学反应就像烹饪，不同的食材（反应物）组合成新的菜肴（产物）');
    } else if (analysis.subject === '编程') {
      analogies.push('算法就像菜谱，告诉计算机一步步如何完成任务');
    }

    return analogies.slice(0, 2); // 最多返回2个比喻
  }

  /**
   * 调整语气
   */
  private adjustTone(content: string, tone: string): string {
    switch (tone) {
      case 'friendly':
        return content.replace(/。/g, '～').replace(/！/g, '～！') + '\n\n希望这个回答对你有帮助！';
      case 'professional':
        return content + '\n\n以上为专业解答，如有疑问请继续提问。';
      case 'encouraging':
        return content + '\n\n很棒的问题！继续努力学习，你一定能掌握这个知识点！';
      case 'strict':
        return content + '\n\n请务必理解并掌握这个概念，这是学习后续内容的基础。';
      default:
        return content;
    }
  }

  /**
   * 确定回答复杂度
   */
  private determineComplexity(analysis: QuestionAnalysis, options: AnswerGenerationOptions): 'simple' | 'moderate' | 'detailed' {
    const userLevel = options.userLevel!;
    const questionDifficulty = analysis.difficulty;
    
    if (userLevel === 'beginner' || questionDifficulty === 'easy') {
      return 'simple';
    } else if (userLevel === 'advanced' && questionDifficulty === 'hard') {
      return 'detailed';
    } else {
      return 'moderate';
    }
  }

  /**
   * 计算整体置信度
   */
  private calculateOverallConfidence(analysis: QuestionAnalysis, knowledgeContext: SearchResult): number {
    const analysisConfidence = analysis.confidence;
    const knowledgeConfidence = knowledgeContext.confidence;
    const hasRelevantKnowledge = knowledgeContext.nodes.length > 0;
    
    let overallConfidence = (analysisConfidence + knowledgeConfidence) / 2;
    
    // 如果有相关知识，提高置信度
    if (hasRelevantKnowledge) {
      overallConfidence += 0.1;
    }
    
    // 如果问题有歧义，降低置信度
    if (analysis.ambiguity.length > 0) {
      overallConfidence -= analysis.ambiguity.length * 0.05;
    }
    
    return Math.max(0, Math.min(1, overallConfidence));
  }

  /**
   * 提取来源
   */
  private extractSources(knowledgeContext: SearchResult): string[] {
    return knowledgeContext.nodes.slice(0, 5).map(node => node.name);
  }

  /**
   * 提取相关主题
   */
  private extractRelatedTopics(knowledgeContext: SearchResult): string[] {
    const topics = new Set<string>();
    
    knowledgeContext.nodes.forEach(node => {
      topics.add(node.subject);
      if (node.related.length > 0) {
        node.related.slice(0, 3).forEach(related => {
          const relatedNode = knowledgeContext.nodes.find(n => n.id === related);
          if (relatedNode) {
            topics.add(relatedNode.name);
          }
        });
      }
    });
    
    return Array.from(topics).slice(0, 5);
  }

  /**
   * 生成直接回退回答（避免循环调用）
   */
  private generateDirectFallback(
    analysis: QuestionAnalysis,
    knowledgeContext: SearchResult,
    options: AnswerGenerationOptions
  ): string {
    const { subject, intent, questionType, keywords, entities, context, complexity } = analysis;
    
    // 深度分析问题特征
    const questionFeatures = this.analyzeQuestionFeatures(analysis, knowledgeContext);
    
    let fallbackAnswer = '';
    
    // 基于学科和问题类型生成更加个性化的回退回答
    if (subject === '数学') {
      fallbackAnswer = this.generateMathFallback(analysis, questionFeatures, knowledgeContext);
    } else if (subject === '物理') {
      fallbackAnswer = this.generatePhysicsFallback(analysis, questionFeatures, knowledgeContext);
    } else if (subject === '化学') {
      fallbackAnswer = this.generateChemistryFallback(analysis, questionFeatures, knowledgeContext);
    } else if (subject === '生物') {
      fallbackAnswer = this.generateBiologyFallback(analysis, questionFeatures, knowledgeContext);
    } else if (subject === '编程') {
      fallbackAnswer = this.generateProgrammingFallback(analysis, questionFeatures, knowledgeContext);
    } else {
      fallbackAnswer = this.generateGeneralFallback(analysis, questionFeatures, knowledgeContext);
    }
    
    // 根据用户选项调整语气
    if (options.preferredTone === 'friendly') {
      fallbackAnswer += '\n\n希望这个回答对你有帮助！';
    } else if (options.preferredTone === 'professional') {
      fallbackAnswer += '\n\n以上为专业解答，如有疑问请继续提问。';
    } else if (options.preferredTone === 'encouraging') {
      fallbackAnswer += '\n\n很棒的问题！继续努力学习，你一定能掌握这个知识点！';
    } else if (options.preferredTone === 'strict') {
      fallbackAnswer += '\n\n请务必理解并掌握这个概念，这是学习后续内容的基础。';
    }
    
    return fallbackAnswer;
  }

  /**
   * 生成数学学科回退回答
   */
  private generateMathFallback(
    analysis: QuestionAnalysis,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>,
    knowledgeContext: SearchResult
  ): string {
    const { questionType, keywords, entities, complexity } = analysis;
    let answer = '';
    
    if (questionType === 'calculation') {
      // 基于具体关键词的精确回答
      if (keywords.includes('完全平方') || keywords.includes('平方公式')) {
        answer = '完全平方公式是(a±b)² = a²±2ab+b²。这个公式在展开平方表达式时非常有用。';
        
        // 根据复杂度添加不同层次的内容
        if (complexity <= 2) {
          answer += '例如：(x+3)² = x²+6x+9。记住这个基本形式，通过练习加深理解。';
        } else {
          answer += '推导过程：(a+b)² = (a+b)(a+b) = a²+ab+ab+b² = a²+2ab+b²。这个公式可以推广到更高次幂的二项式展开。';
        }
        
        // 添加应用场景
        if (features.hasPracticalApplication) {
          answer += '在实际应用中，这个公式常用于简化表达式和求解二次方程。';
        }
      }
      else if (keywords.includes('导数') || keywords.includes('微分')) {
        answer = '导数是函数在某一点处的变化率，表示函数曲线在该点的切线斜率。';
        
        if (complexity <= 2) {
          answer += '基本导数公式：(x^n)\' = nx^(n-1)，(sin x)\' = cos x，(e^x)\' = e^x。';
        } else {
          answer += '导数的定义：f\'(x) = lim(h→0) [f(x+h)-f(x)]/h。导数有几何意义（切线斜率）和物理意义（瞬时变化率）。';
        }
      }
      else {
        // 通用计算问题回答
        answer = '这是一个数学计算问题。';
        
        if (features.hasNumericalData) {
          answer += '根据题目中的数值，需要选择合适的公式进行计算。';
        }
        
        answer += '建议按照以下步骤：1) 理解题意，明确已知条件和求解目标；2) 选择相关公式和定理；3) 按逻辑步骤进行计算；4) 验证结果的合理性。';
        
        if (complexity > 3) {
          answer += '对于复杂问题，可以尝试分解为多个简单步骤，或者使用代数变换简化表达式。';
        }
      }
    }
    else if (questionType === 'concept' || questionType === 'definition') {
      if (keywords.includes('函数')) {
        answer = '函数是一种特殊的对应关系，对于定义域内的每一个输入值，都有唯一确定的输出值与之对应。';
        
        if (complexity <= 2) {
          answer += '例如：f(x) = 2x+1，当x=3时，f(3)=7。函数可以用解析式、表格或图像表示。';
        } else {
          answer += '函数的核心要素：定义域、值域和对应法则。函数可以按不同标准分类：按定义域（实函数、复函数）、按值域（有界函数、无界函数）、按性质（单调函数、周期函数等）。';
        }
        
        if (features.requiresVisualization) {
          answer += '理解函数的最佳方式是绘制其图像，可以直观地看出函数的性质。';
        }
      }
      else {
        answer = '这是一个数学概念问题。';
        answer += '建议从以下角度理解：1) 基本定义和核心特征；2) 与相关概念的区别和联系；3) 具体例子和反例；4) 实际应用场景。';
        
        if (features.requiresVisualization) {
          answer += '对于几何概念，画图是理解的关键；对于代数概念，可以通过具体数值例子加深理解。';
        }
      }
    }
    else if (questionType === 'comparison') {
      answer = '这是一个数学比较问题。';
      answer += '建议从多个维度进行比较：1) 定义和基本性质；2) 适用条件和范围；3) 计算方法和复杂度；4) 典型应用场景。';
      
      if (features.hasComparativeElements) {
        answer += '可以使用表格形式清晰展示不同概念的异同点。';
      }
    }
    else {
      // 通用数学问题
      answer = '这是一个数学问题。';
      answer += `根据问题复杂度（${complexity}/5），建议${complexity <= 2 ? '从基础概念入手' : complexity <= 4 ? '深入分析相关原理' : '综合运用多个知识点'}进行解答。`;
    }
    
    // 添加学习建议
    if (knowledgeContext.suggestions.length > 0) {
      answer += '\n\n学习建议：\n' + knowledgeContext.suggestions.slice(0, 2).join('\n');
    }
    
    // 添加相关知识
    if (knowledgeContext.nodes.length > 0) {
      answer += '\n\n相关知识：\n' + knowledgeContext.nodes.slice(0, 2).map(node => node.name).join('、');
    }
    
    return answer;
  }

  /**
   * 生成物理学科回退回答
   */
  private generatePhysicsFallback(
    analysis: QuestionAnalysis,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>,
    knowledgeContext: SearchResult
  ): string {
    const { questionType, keywords, entities, complexity } = analysis;
    let answer = '';
    
    if (questionType === 'calculation') {
      if (keywords.includes('牛顿') || keywords.includes('力')) {
        answer = '牛顿第二定律：F = ma，即物体所受合外力等于质量与加速度的乘积。';
        
        if (features.hasNumericalData) {
          answer += '使用时要注意单位的统一：力的单位是牛顿(N)，质量的单位是千克(kg)，加速度的单位是米/秒²(m/s²)。';
        }
        
        if (features.hasPracticalApplication) {
          answer += '这个定律在日常生活中有广泛应用，如汽车制动、电梯运行等。';
        }
      }
      else {
        answer = '这是一个物理计算问题。';
        answer += '建议按照物理思维方法：1) 分析物理情景，明确研究对象；2) 确定适用的物理定律和原理；3) 建立数学方程；4) 求解并验证结果。';
        
        if (features.hasNumericalData) {
          answer += '特别注意单位的统一和有效数字的处理。';
        }
      }
    }
    else if (questionType === 'concept') {
      if (keywords.includes('能量') || keywords.includes('功')) {
        answer = '能量是物体做功能力的量度，功是力在位移方向上的分量与位移的乘积。';
        answer += '能量守恒定律是自然界的基本定律之一：能量既不能凭空产生，也不能凭空消失，只能从一种形式转化为另一种形式。';
        
        if (features.hasPracticalApplication) {
          answer += '这个原理在能源利用、机械设计等领域有重要应用。';
        }
      }
      else {
        answer = '这是一个物理概念问题。';
        answer += '建议从以下角度理解：1) 物理定义和数学表达；2) 物理意义和直观理解；3) 实验验证和观测现象；4) 实际应用和技术价值。';
      }
    }
    else {
      answer = '这是一个物理问题。';
      answer += '物理学研究物质的基本结构和运动规律。建议注重物理图像的建立和物理直觉的培养。';
    }
    
    // 添加学习建议
    if (knowledgeContext.suggestions.length > 0) {
      answer += '\n\n学习建议：\n' + knowledgeContext.suggestions.slice(0, 2).join('\n');
    }
    
    // 添加相关知识
    if (knowledgeContext.nodes.length > 0) {
      answer += '\n\n相关知识：\n' + knowledgeContext.nodes.slice(0, 2).map(node => node.name).join('、');
    }
    
    return answer;
  }

  /**
   * 生成化学学科回退回答
   */
  private generateChemistryFallback(
    analysis: QuestionAnalysis,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>,
    knowledgeContext: SearchResult
  ): string {
    const { questionType, keywords, entities, complexity } = analysis;
    let answer = '';
    
    if (keywords.includes('呼吸作用')) {
      answer = '呼吸作用是生物体将有机物分解并释放能量的过程。';
      answer += '在有氧条件下，葡萄糖完全氧化：C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 能量。';
      answer += '这个过程包含糖酵解、柠檬酸循环和电子传递链三个阶段，总共产生约38个ATP。';
    }
    else if (questionType === 'calculation') {
      answer = '这是一个化学计算问题。';
      answer += '化学计算通常涉及：1) 化学方程式的配平；2) 摩尔质量的计算；3) 物质的量、质量、体积的换算；4) 溶液浓度的计算。';
      
      if (features.hasNumericalData) {
        answer += '计算时要注意有效数字和单位的正确使用。';
      }
    }
    else if (questionType === 'concept') {
      answer = '这是一个化学概念问题。';
      answer += '建议从以下角度理解：1) 微观结构（原子、分子层面）；2) 宏观性质（物理性质、化学性质）；3) 反应规律和机理；4) 实际应用。';
    }
    else {
      answer = '这是一个化学问题。';
      answer += '化学研究物质的组成、结构、性质和变化规律。建议注重结构与性质的关系，以及化学反应的机理。';
    }
    
    // 添加学习建议
    if (knowledgeContext.suggestions.length > 0) {
      answer += '\n\n学习建议：\n' + knowledgeContext.suggestions.slice(0, 2).join('\n');
    }
    
    // 添加相关知识
    if (knowledgeContext.nodes.length > 0) {
      answer += '\n\n相关知识：\n' + knowledgeContext.nodes.slice(0, 2).map(node => node.name).join('、');
    }
    
    return answer;
  }

  /**
   * 生成生物学科回退回答
   */
  private generateBiologyFallback(
    analysis: QuestionAnalysis,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>,
    knowledgeContext: SearchResult
  ): string {
    const { questionType, keywords, entities, complexity } = analysis;
    let answer = '';
    
    if (keywords.includes('呼吸作用')) {
      answer = '生物呼吸作用是细胞将有机物氧化分解，释放能量的过程。';
      answer += '包括有氧呼吸和无氧呼吸两种类型。有氧呼吸产生ATP多（约38个），无氧呼吸产生ATP少（约2个）但能在无氧条件下进行。';
      answer += '呼吸作用是生物体能量代谢的核心过程，为生命活动提供能量。';
    }
    else if (questionType === 'concept') {
      answer = '这是一个生物概念问题。';
      answer += '建议从以下角度理解：1) 结构与功能的统一；2) 进化观点和适应性；3) 生命活动的调节机制；4) 生态系统的整体性。';
    }
    else {
      answer = '这是一个生物问题。';
      answer += '生物学研究生命现象和生命活动规律。建议注重结构与功能的关系，以及生物体与环境的相互作用。';
    }
    
    // 添加学习建议
    if (knowledgeContext.suggestions.length > 0) {
      answer += '\n\n学习建议：\n' + knowledgeContext.suggestions.slice(0, 2).join('\n');
    }
    
    // 添加相关知识
    if (knowledgeContext.nodes.length > 0) {
      answer += '\n\n相关知识：\n' + knowledgeContext.nodes.slice(0, 2).map(node => node.name).join('、');
    }
    
    return answer;
  }

  /**
   * 生成编程学科回退回答
   */
  private generateProgrammingFallback(
    analysis: QuestionAnalysis,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>,
    knowledgeContext: SearchResult
  ): string {
    const { questionType, keywords, entities, complexity } = analysis;
    let answer = '';
    
    if (questionType === 'application') {
      answer = '这是一个编程应用问题。';
      answer += '建议按照软件工程方法：1) 需求分析和问题分解；2) 算法设计和数据结构选择；3) 代码实现和测试；4) 优化和维护。';
      
      if (features.requiresStepByStep) {
        answer += '实现时要注意代码的可读性、健壮性和效率。';
      }
    }
    else if (questionType === 'concept') {
      answer = '这是一个编程概念问题。';
      answer += '建议从以下角度理解：1) 概念的定义和目的；2) 实现原理和机制；3) 使用场景和优缺点；4) 具体代码示例。';
    }
    else {
      answer = '这是一个编程问题。';
      answer += '编程是解决问题的工具，核心是算法思维和逻辑表达。建议注重问题分析、算法设计和代码实现能力的培养。';
    }
    
    // 添加学习建议
    if (knowledgeContext.suggestions.length > 0) {
      answer += '\n\n学习建议：\n' + knowledgeContext.suggestions.slice(0, 2).join('\n');
    }
    
    // 添加相关知识
    if (knowledgeContext.nodes.length > 0) {
      answer += '\n\n相关知识：\n' + knowledgeContext.nodes.slice(0, 2).map(node => node.name).join('、');
    }
    
    return answer;
  }

  /**
   * 生成通用回退回答
   */
  private generateGeneralFallback(
    analysis: QuestionAnalysis,
    features: ReturnType<IntelligentAnswerService['analyzeQuestionFeatures']>,
    knowledgeContext: SearchResult
  ): string {
    const { keywords, complexity, questionType } = analysis;
    let answer = '';
    
    if (keywords.length > 0) {
      answer = `这是一个关于"${keywords.join('、')}"的问题。`;
    } else {
      answer = '这是一个很好的问题。';
    }
    
    // 根据问题类型提供针对性建议
    if (questionType === 'calculation') {
      answer += '建议先理解相关原理，然后按照逻辑步骤进行计算。';
    } else if (questionType === 'concept') {
      answer += '建议从基本定义开始理解，然后通过具体例子掌握概念。';
    } else if (questionType === 'comparison') {
      answer += '建议从多个维度比较不同概念，找出相同点和不同点。';
    } else {
      answer += '建议从基础概念开始理解，然后逐步深入探讨。';
    }
    
    // 根据复杂度调整建议
    if (complexity <= 2) {
      answer += '这个问题相对简单，可以通过基础知识和方法解决。';
    } else if (complexity <= 4) {
      answer += '这个问题有一定难度，需要综合运用多个知识点。';
    } else {
      answer += '这是一个复杂问题，需要深入分析和系统性思考。';
    }
    
    // 添加学习建议
    if (knowledgeContext.suggestions.length > 0) {
      answer += '\n\n学习建议：\n' + knowledgeContext.suggestions.slice(0, 2).join('\n');
    }
    
    // 添加相关知识
    if (knowledgeContext.nodes.length > 0) {
      answer += '\n\n相关知识：\n' + knowledgeContext.nodes.slice(0, 2).map(node => node.name).join('、');
    }
    
    return answer;
  }

  /**
   * 生成简单回退回答（完全避免循环调用）
   */
  private generateSimpleFallbackAnswer(
    question: string,
    options: AnswerGenerationOptions,
    startTime: number
  ): PersonalizedAnswer {
    // 根据问题内容生成简单的回退回答
    let fallbackContent = '抱歉，我现在无法为您提供详细的回答。';
    
    // 简单的关键词匹配，提供基本回答
    if (question.includes('计算') || question.includes('展开')) {
      fallbackContent = '这是一个数学计算问题。建议您使用相关的数学公式进行计算，如果需要具体步骤，请稍后重试。';
    } else if (question.includes('定义') || question.includes('什么是')) {
      fallbackContent = '这是一个概念定义问题。建议您查阅相关教材或资料获取准确定义，如果需要详细解释，请稍后重试。';
    } else if (question.includes('比较') || question.includes('区别')) {
      fallbackContent = '这是一个比较分析问题。建议您从多个维度分析相关概念的异同点，如果需要详细对比，请稍后重试。';
    } else {
      fallbackContent = '抱歉，我现在无法为您提供详细的回答。请稍后重试，或者尝试重新表述您的问题。';
    }
    
    // 根据用户选项调整语气
    if (options.preferredTone === 'friendly') {
      fallbackContent += '\n\n希望这个回答对你有帮助！';
    } else if (options.preferredTone === 'professional') {
      fallbackContent += '\n\n以上为基本解答，如有疑问请继续提问。';
    } else if (options.preferredTone === 'encouraging') {
      fallbackContent += '\n\n很棒的问题！继续努力学习，你一定能掌握这个知识点！';
    } else if (options.preferredTone === 'strict') {
      fallbackContent += '\n\n请务必理解并掌握这个概念，这是学习后续内容的基础。';
    }
    
    return {
      id: `simple_fallback_${Date.now()}`,
      question,
      answer: fallbackContent,
      confidence: 0.2,
      analysis: {
        id: `simple_fallback_analysis_${Date.now()}`,
        originalQuestion: question,
        processedQuestion: question.toLowerCase(),
        intent: 'concept',
        entities: [],
        keywords: [],
        subject: '通用',
        difficulty: 'medium',
        complexity: 1,
        hasMultipleParts: false,
        questionType: 'concept',
        context: '',
        ambiguity: [],
        confidence: 0.2,
        timestamp: new Date()
      },
      knowledgeContext: {
        nodes: [],
        relations: [],
        confidence: 0,
        suggestions: ['请稍后重试', '检查网络连接', '尝试简化问题']
      },
      personalization: {
        tone: options.preferredTone || 'friendly',
        complexity: 'simple',
        examples: [],
        analogies: [],
        learningPath: []
      },
      metadata: {
        responseTime: Date.now() - startTime,
        sources: [],
        difficulty: 'medium',
        subject: '通用',
        relatedTopics: []
      },
      timestamp: new Date()
    };
  }

  /**
   * 生成简单回退内容（完全避免循环调用）
   */
  private generateSimpleFallbackContent(
    analysis: QuestionAnalysis,
    knowledgeContext: SearchResult,
    options: AnswerGenerationOptions
  ): string {
    const { questionType, keywords } = analysis;
    let content = '';
    
    // 基于问题类型生成简单回答
    if (questionType === 'calculation') {
      content = '这是一个计算问题。建议您按照相关公式和步骤进行计算，确保每一步都准确无误。';
    } else if (questionType === 'concept' || questionType === 'definition') {
      content = '这是一个概念问题。建议您理解基本定义和核心特征，通过具体例子加深理解。';
    } else if (questionType === 'comparison') {
      content = '这是一个比较问题。建议您从多个维度分析不同概念的异同点，找出关键区别。';
    } else {
      content = '这是一个需要分析的问题。建议您从基本概念入手，逐步深入理解相关原理。';
    }
    
    // 根据用户选项调整语气
    if (options.preferredTone === 'friendly') {
      content += '\n\n希望这个回答对你有帮助！';
    } else if (options.preferredTone === 'professional') {
      content += '\n\n以上为基本解答，如有疑问请继续提问。';
    } else if (options.preferredTone === 'encouraging') {
      content += '\n\n很棒的问题！继续努力学习，你一定能掌握这个知识点！';
    } else if (options.preferredTone === 'strict') {
      content += '\n\n请务必理解并掌握这个概念，这是学习后续内容的基础。';
    }
    
    return content;
  }

  /**
   * 生成错误回退回答
   */
  private generateFallbackAnswer(
    question: string,
    options: AnswerGenerationOptions,
    startTime: number
  ): PersonalizedAnswer {
    const fallbackContent = '抱歉，我现在无法为您提供个性化的回答。这可能是由于网络问题或系统维护。请稍后重试，或者尝试重新表述您的问题。';
    
    return {
      id: `fallback_${Date.now()}`,
      question,
      answer: fallbackContent,
      confidence: 0.1,
      analysis: {
        id: `fallback_analysis_${Date.now()}`,
        originalQuestion: question,
        processedQuestion: question.toLowerCase(),
        intent: 'concept',
        entities: [],
        keywords: [],
        subject: '通用',
        difficulty: 'medium',
        complexity: 1,
        hasMultipleParts: false,
        questionType: 'concept',
        context: '',
        ambiguity: [],
        confidence: 0.1,
        timestamp: new Date()
      },
      knowledgeContext: {
        nodes: [],
        relations: [],
        confidence: 0,
        suggestions: ['请稍后重试', '检查网络连接']
      },
      personalization: {
        tone: options.preferredTone || 'friendly',
        complexity: 'simple',
        examples: [],
        analogies: [],
        learningPath: []
      },
      metadata: {
        responseTime: Date.now() - startTime,
        sources: [],
        difficulty: 'medium',
        subject: '通用',
        relatedTopics: []
      },
      timestamp: new Date()
    };
  }
}

export const intelligentAnswerService = new IntelligentAnswerService();