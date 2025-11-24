import { logger } from '../utils/logger';

export interface QuestionAnalysis {
  id: string;
  originalQuestion: string;
  processedQuestion: string;
  intent: string;
  entities: Array<{
    type: string;
    value: string;
    position: number;
    confidence: number;
  }>;
  keywords: string[];
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  complexity: number;
  hasMultipleParts: boolean;
  questionType: 'calculation' | 'concept' | 'definition' | 'comparison' | 'application' | 'analysis';
  context: string;
  ambiguity: Array<{
    type: string;
    description: string;
    suggestion: string;
  }>;
  confidence: number;
  timestamp: Date;
}

export interface AnalysisResult {
  success: boolean;
  analysis?: QuestionAnalysis;
  error?: string;
}

class QuestionAnalysisService {
  private intentPatterns: Map<string, RegExp[]> = new Map();
  private entityPatterns: Map<string, RegExp> = new Map();
  private subjectKeywords: Map<string, string[]> = new Map();
  private difficultyIndicators: Map<string, number> = new Map();

  constructor() {
    this.initializePatterns();
  }

  /**
   * 初始化分析模式
   */
  private initializePatterns(): void {
    // 意图识别模式
    this.intentPatterns.set('calculation', [
      /计算|求|解|算|等于|多少/gi,
      /x\s*[=\+\-]\s*\d+|a\s*[=\+\-]\s*\d+/gi,
      /\d+\s*[+\-\*\/]\s*\d+/gi
    ]);

    this.intentPatterns.set('definition', [
      /什么是|定义|解释|含义|概念/gi,
      /什么叫|如何理解|...是什么/gi
    ]);

    this.intentPatterns.set('comparison', [
      /比较|对比|区别|差异|相同|不同/gi,
      /哪个更好|优缺点|优劣/gi
    ]);

    this.intentPatterns.set('application', [
      /应用|使用|如何|怎么|方法|步骤/gi,
      /实现|操作|实践|举例/gi
    ]);

    this.intentPatterns.set('analysis', [
      /分析|原因|为什么|原理|机制/gi,
      /影响|因素|关系|作用/gi
    ]);

    // 实体识别模式
    this.entityPatterns.set('equation', /([a-zA-Z]\s*\^?\s*2\s*[\+\-]\s*\d*[a-zA-Z]?\s*[\+\-]\s*\d+|[a-zA-Z]²\s*[\+\-]\s*\d*[a-zA-Z]?\s*[\+\-]\s*\d+)/gi);
    this.entityPatterns.set('number', /(\d+(?:\.\d+)?)/g);
    this.entityPatterns.set('unit', /(kg|g|米|秒|牛顿|伏特|安培|开尔文|摄氏度|m\/s|km\/h|N|V|A|K|°C)/gi);
    this.entityPatterns.set('variable', /[a-zA-Z](?!\^)/g);

    // 学科关键词
    this.subjectKeywords.set('数学', [
      '方程', '函数', '导数', '积分', '微积分', '几何', '三角', '代数', '数列', '概率', '统计', '泰勒', '极限', '矩阵', '向量',
      '完全平方', '平方', '根', '因式', '分解', '多项式', '二次', '一次', '线性', '非线性', '变量', '系数', '常数', '解', '求',
      '计算', '公式', '定理', '证明', '等于', '大于', '小于', '集合', '映射', '定义域', '值域', '单调', '奇偶', '周期'
    ]);

    this.subjectKeywords.set('物理', [
      '力', '运动', '能量', '功', '功率', '电', '磁', '光', '热', '波', '声', '牛顿', '爱因斯坦', '相对论', '量子', '力学',
      '速度', '加速度', '质量', '重力', '摩擦', '弹性', '碰撞', '动量', '冲量', '转动', '振动', '频率', '波长', '振幅',
      '电流', '电压', '电阻', '电容', '电感', '磁场', '磁通', '电磁感应', '折射', '反射', '透镜', '焦距', '成像'
    ]);

    this.subjectKeywords.set('化学', [
      '反应', '化学', '分子', '原子', '化学键', '化合物', '元素', '周期表', '有机', '无机', '酸', '碱', '氧化', '还原',
      '呼吸作用', '光合作用', '新陈代谢', '酶', '催化剂', '平衡', '浓度', '摩尔', '质量', '体积', '压强', '温度',
      '溶液', '溶解', '结晶', '沉淀', '过滤', '蒸馏', '萃取', 'pH值', '离子', '电子', '质子', '中子', '同位素'
    ]);

    this.subjectKeywords.set('生物', [
      '细胞', '基因', 'DNA', '蛋白质', '进化', '生态系统', '生物', '植物', '动物', '人体', '器官', '组织',
      '呼吸作用', '光合作用', '新陈代谢', '酶', '激素', '神经', '肌肉', '骨骼', '血液', '循环', '消化', '吸收',
      '遗传', '变异', '选择', '适应', '分类', '界门纲目科属种', '病毒', '细菌', '真菌', '原生动物'
    ]);

    this.subjectKeywords.set('编程', [
      '算法', '代码', '编程', '函数', '循环', '数组', '链表', '栈', '队列', '排序', '搜索', '递归', '类', '对象',
      '变量', '常量', '数据类型', '条件', '分支', '判断', '逻辑', '运算符', '表达式', '语句', '注释', '调试', '测试',
      '面向对象', '封装', '继承', '多态', '接口', '抽象', '模块', '库', '框架', 'API', '数据库', '网络', '并发'
    ]);

    // 难度指标
    this.difficultyIndicators.set('easy', 1);
    this.difficultyIndicators.set('medium', 2);
    this.difficultyIndicators.set('hard', 3);
  }

  /**
   * 分析问题
   */
  async analyzeQuestion(question: string, context?: any): Promise<AnalysisResult> {
    try {
      const analysis: QuestionAnalysis = {
        id: `analysis_${Date.now()}`,
        originalQuestion: question,
        processedQuestion: this.preprocessQuestion(question),
        intent: '',
        entities: [],
        keywords: [],
        subject: '',
        difficulty: 'medium',
        complexity: 0,
        hasMultipleParts: false,
        questionType: 'concept',
        context: context || '',
        ambiguity: [],
        confidence: 0,
        timestamp: new Date()
      };

      // 识别意图
      analysis.intent = this.identifyIntent(analysis.processedQuestion);
      
      // 提取实体
      analysis.entities = this.extractEntities(analysis.processedQuestion);
      
      // 提取关键词
      analysis.keywords = this.extractKeywords(analysis.processedQuestion);
      
      // 识别学科
      analysis.subject = this.identifySubject(analysis.keywords, analysis.entities);
      
      // 评估难度
      analysis.difficulty = this.assessDifficulty(analysis.processedQuestion, analysis.entities);
      
      // 计算复杂度
      analysis.complexity = this.calculateComplexity(analysis);
      
      // 检查多部分问题
      analysis.hasMultipleParts = this.detectMultipleParts(analysis.processedQuestion);
      
      // 识别问题类型
      analysis.questionType = this.identifyQuestionType(analysis.intent, analysis.entities);
      
      // 检测歧义
      analysis.ambiguity = this.detectAmbiguity(analysis.processedQuestion);
      
      // 计算置信度
      analysis.confidence = this.calculateConfidence(analysis);

      logger.info('Question analysis completed', {
        analysisId: analysis.id,
        intent: analysis.intent,
        subject: analysis.subject,
        confidence: analysis.confidence,
        timestamp: analysis.timestamp.toISOString()
      });

      return {
        success: true,
        analysis
      };
    } catch (error) {
      logger.error('Question analysis failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        question,
        timestamp: new Date().toISOString()
      });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Analysis failed'
      };
    }
  }

  /**
   * 预处理问题
   */
  private preprocessQuestion(question: string): string {
    return question
      .trim()
      .replace(/\s+/g, ' ') // 标准化空格
      .replace(/[，。！？]/g, '.') // 标准化标点符号
      .toLowerCase();
  }

  /**
   * 识别问题意图
   */
  private identifyIntent(question: string): string {
    let maxScore = 0;
    let detectedIntent = 'concept';

    for (const [intent, patterns] of this.intentPatterns.entries()) {
      let score = 0;
      for (const pattern of patterns) {
        const matches = question.match(pattern);
        if (matches) {
          score += matches.length;
        }
      }

      if (score > maxScore) {
        maxScore = score;
        detectedIntent = intent;
      }
    }

    return detectedIntent;
  }

  /**
   * 提取实体
   */
  private extractEntities(question: string): Array<{
    type: string;
    value: string;
    position: number;
    confidence: number;
  }> {
    const entities: Array<{
      type: string;
      value: string;
      position: number;
      confidence: number;
    }> = [];

    for (const [type, pattern] of this.entityPatterns.entries()) {
      let match;
      while ((match = pattern.exec(question)) !== null) {
        entities.push({
          type,
          value: match[0],
          position: match.index,
          confidence: this.calculateEntityConfidence(type, match[0])
        });
      }
    }

    return entities.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * 提取关键词
   */
  private extractKeywords(question: string): string[] {
    const keywords: string[] = [];
    const words = question.split(/\s+/);
    
    for (const word of words) {
      if (word.length > 2 && !this.isStopWord(word)) {
        keywords.push(word);
      }
    }

    return [...new Set(keywords)]; // 去重
  }

  /**
   * 识别学科
   */
  private identifySubject(keywords: string[], entities: any[]): string {
    const subjectScores: Map<string, number> = new Map();
    const question = keywords.join(' ');

    // 基于关键词评分 - 增强匹配逻辑
    for (const [subject, subjectKeywords] of this.subjectKeywords.entries()) {
      let score = 0;
      for (const keyword of keywords) {
        // 精确匹配
        if (subjectKeywords.includes(keyword)) {
          score += 3;
        }
        // 部分匹配
        for (const subjectKeyword of subjectKeywords) {
          if (subjectKeyword.includes(keyword) || keyword.includes(subjectKeyword)) {
            score += 1;
          }
        }
      }
      subjectScores.set(subject, score);
    }

    // 基于实体评分
    for (const entity of entities) {
      if (entity.type === 'equation') {
        subjectScores.set('数学', (subjectScores.get('数学') || 0) + 3);
      } else if (entity.type === 'unit') {
        // 物理单位
        if (['牛顿', 'N', '焦耳', 'J', '瓦特', 'W', '米', 'm', '秒', 's', '千克', 'kg'].includes(entity.value)) {
          subjectScores.set('物理', (subjectScores.get('物理') || 0) + 2);
        }
        // 化学单位
        else if (['摩尔', 'mol', '升', 'L', '帕斯卡', 'Pa'].includes(entity.value)) {
          subjectScores.set('化学', (subjectScores.get('化学') || 0) + 2);
        }
      }
    }

    // 特殊模式匹配
    if (question.includes('呼吸') || question.includes('光合')) {
      if (question.includes('作用') || question.includes('过程')) {
        // 优先判断为生物，其次是化学
        const bioScore = (subjectScores.get('生物') || 0) + 5;
        const chemScore = (subjectScores.get('化学') || 0) + 3;
        subjectScores.set('生物', bioScore);
        subjectScores.set('化学', chemScore);
      }
    }

    if (question.includes('完全平方') || question.includes('平方公式')) {
      subjectScores.set('数学', (subjectScores.get('数学') || 0) + 10);
    }

    // 返回得分最高的学科
    let maxScore = 1; // 提高阈值，避免轻易返回"通用"
    let detectedSubject = '通用';
    for (const [subject, score] of subjectScores.entries()) {
      if (score > maxScore) {
        maxScore = score;
        detectedSubject = subject;
      }
    }

    return detectedSubject;
  }

  /**
   * 评估难度
   */
  private assessDifficulty(question: string, entities: any[]): 'easy' | 'medium' | 'hard' {
    let difficultyScore = 2; // 默认中等

    // 基于实体复杂度
    const hasComplexEquation = entities.some(e => e.type === 'equation' && e.value.includes('^2'));
    const hasMultipleNumbers = entities.filter(e => e.type === 'number').length > 2;
    const hasVariables = entities.some(e => e.type === 'variable');

    if (hasComplexEquation || hasMultipleNumbers) {
      difficultyScore += 1;
    }

    if (hasVariables && hasComplexEquation) {
      difficultyScore += 1;
    }

    // 基于问题长度和复杂词汇
    if (question.length > 50) {
      difficultyScore += 0.5;
    }

    const complexWords = ['微积分', '导数', '积分', '矩阵', '量子', '相对论', '微分方程'];
    for (const word of complexWords) {
      if (question.includes(word)) {
        difficultyScore += 1;
      }
    }

    if (difficultyScore <= 1.5) return 'easy';
    if (difficultyScore <= 3) return 'medium';
    return 'hard';
  }

  /**
   * 计算复杂度
   */
  private calculateComplexity(analysis: QuestionAnalysis): number {
    let complexity = 0;

    // 基于意图的复杂度
    const intentComplexity = {
      'calculation': 3,
      'definition': 1,
      'comparison': 2,
      'application': 4,
      'analysis': 5,
      'concept': 1
    };

    complexity += intentComplexity[analysis.intent as keyof typeof intentComplexity] || 1;

    // 基于实体数量的复杂度
    complexity += analysis.entities.length * 0.5;

    // 基于关键词数量的复杂度
    complexity += analysis.keywords.length * 0.3;

    // 基于问题长度的复杂度
    complexity += analysis.processedQuestion.length * 0.1;

    return Math.round(complexity * 10) / 10;
  }

  /**
   * 检测多部分问题
   */
  private detectMultipleParts(question: string): boolean {
    const partSeparators = ['和', '与', '以及', '还有', '另外', '同时', '分别', '各自'];
    return partSeparators.some(separator => question.includes(separator));
  }

  /**
   * 识别问题类型
   */
  private identifyQuestionType(intent: string, entities: any[]): 'calculation' | 'concept' | 'definition' | 'comparison' | 'application' | 'analysis' {
    const typeMapping: Record<string, 'calculation' | 'concept' | 'definition' | 'comparison' | 'application' | 'analysis'> = {
      'calculation': 'calculation',
      'definition': 'definition',
      'comparison': 'comparison',
      'application': 'application',
      'analysis': 'analysis'
    };

    return typeMapping[intent] || 'concept';
  }

  /**
   * 检测歧义
   */
  private detectAmbiguity(question: string): Array<{
    type: string;
    description: string;
    suggestion: string;
  }> {
    const ambiguities: Array<{
      type: string;
      description: string;
      suggestion: string;
    }> = [];

    // 检测代数歧义
    if (question.includes('x') && question.includes('乘')) {
      ambiguities.push({
        type: 'variable_ambiguity',
        description: '变量x可能指代不明确',
        suggestion: '请明确x的具体含义或取值范围'
      });
    }

    // 检测单位歧义
    const units = question.match(/(kg|g|米|秒|牛顿|伏特|安培|开尔文|摄氏度)/gi);
    if (units && units.length > 1) {
      ambiguities.push({
        type: 'unit_ambiguity',
        description: '存在多个不同类型的单位',
        suggestion: '请统一单位或明确各个单位的含义'
      });
    }

    // 检测范围歧义
    if (question.includes('之间') && !question.includes('到')) {
      ambiguities.push({
        type: 'range_ambiguity',
        description: '范围描述不够明确',
        suggestion: '请明确具体的起止点或距离'
      });
    }

    return ambiguities;
  }

  /**
   * 计算实体置信度
   */
  private calculateEntityConfidence(type: string, value: string): number {
    const confidenceBase = {
      'equation': 0.9,
      'number': 0.95,
      'unit': 0.85,
      'variable': 0.8
    };

    let confidence = confidenceBase[type as keyof typeof confidenceBase] || 0.5;

    // 根据值的复杂度调整置信度
    if (value.length > 10) {
      confidence -= 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * 计算整体置信度
   */
  private calculateConfidence(analysis: QuestionAnalysis): number {
    let confidence = 0.5; // 基础置信度

    // 基于意图识别的置信度
    if (analysis.intent !== 'concept') {
      confidence += 0.2;
    }

    // 基于实体识别的置信度
    if (analysis.entities.length > 0) {
      const avgEntityConfidence = analysis.entities.reduce((sum, e) => sum + e.confidence, 0) / analysis.entities.length;
      confidence += avgEntityConfidence * 0.3;
    }

    // 基于学科识别的置信度
    if (analysis.subject !== '通用') {
      confidence += 0.2;
    }

    // 基于歧义检测调整置信度
    if (analysis.ambiguity.length > 0) {
      confidence -= analysis.ambiguity.length * 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * 判断是否为停用词
   */
  private isStopWord(word: string): boolean {
    const stopWords = ['的', '了', '在', '是', '有', '和', '与', '或', '但', '而', '也', '都', '很', '非常', '这', '那', '就', '还', '对', '把', '被', '从', '到', '给', '让', '向', '往', '去', '为', '以', '及', '其', '它', '她', '他', '我', '你', '们', '什么', '怎么', '为什么', '因为', '所以', '如果', '虽然', '然后', '接着', '还有', '另外', '总之', '总而言之'];
    return stopWords.includes(word);
  }
}

export const questionAnalysisService = new QuestionAnalysisService();