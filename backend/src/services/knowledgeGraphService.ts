
import { logger } from '../utils/logger';

export interface KnowledgeNode {
  id: string;
  name: string;
  type: 'concept' | 'formula' | 'theorem' | 'example' | 'application' | 'algorithm';
  subject: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prerequisites: string[]; // 前置知识点ID
  related: string[]; // 相关知识点ID
  examples?: string[];
  formulas?: string[];
  applications?: string[];
  confidence: number;
  timestamp: Date;
}

export interface KnowledgeRelation {
  id: string;
  source: string; // 源节点ID
  target: string; // 目标节点ID
  type: 'prerequisite' | 'related' | 'application' | 'example' | 'contradiction';
  strength: number; // 关系强度 0-1
  description: string;
  timestamp: Date;
}

export interface KnowledgePath {
  id: string;
  start: string;
  end: string;
  nodes: string[];
  relations: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: number; // 预估学习时间（分钟）
  description: string;
  confidence: number;
}

export interface SearchResult {
  nodes: KnowledgeNode[];
  relations: KnowledgeRelation[];
  paths?: KnowledgePath[];
  confidence: number;
  suggestions: string[];
}

class KnowledgeGraphService {
  private nodes: Map<string, KnowledgeNode> = new Map();
  private relations: Map<string, KnowledgeRelation> = new Map();
  private initialized: boolean = false;

  constructor() {
    // 同步初始化知识库，确保服务可用时知识库已准备好
    this.initializeKnowledgeBaseSync();
  }

  /**
   * 同步初始化知识库
   */
  private initializeKnowledgeBaseSync(): void {
    try {
      // 数学知识点
      this.addMathKnowledge();
      
      // 物理知识点
      this.addPhysicsKnowledge();
      
      // 化学知识点
      this.addChemistryKnowledge();
      
      // 编程知识点
      this.addProgrammingKnowledge();
      
      // 添加生物知识点
      this.addBiologyKnowledge();
      
      this.initialized = true;
      logger.info('Knowledge graph initialized successfully', {
        nodesCount: this.nodes.size,
        relationsCount: this.relations.size,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Failed to initialize knowledge graph', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * 异步初始化知识库（保留兼容性）
   */
  private async initializeKnowledgeBase(): Promise<void> {
    this.initializeKnowledgeBaseSync();
  }

  /**
   * 添加数学知识点
   */
  private addMathKnowledge(): void {
    // 基础概念
    const basicConcepts = [
      {
        id: 'math_basic_arithmetic',
        name: '基础算术',
        type: 'concept' as const,
        subject: '数学',
        description: '加减乘除等基本运算',
        difficulty: 'easy' as const,
        prerequisites: [],
        related: ['math_fractions', 'math_decimals']
      },
      {
        id: 'math_fractions',
        name: '分数',
        type: 'concept' as const,
        subject: '数学',
        description: '分数的概念和运算',
        difficulty: 'easy' as const,
        prerequisites: ['math_basic_arithmetic'],
        related: ['math_decimals', 'math_percentages']
      },
      {
        id: 'math_decimals',
        name: '小数',
        type: 'concept' as const,
        subject: '数学',
        description: '小数的概念和运算',
        difficulty: 'easy' as const,
        prerequisites: ['math_basic_arithmetic'],
        related: ['math_fractions', 'math_percentages']
      },
      {
        id: 'math_algebra_basics',
        name: '代数基础',
        type: 'concept' as const,
        subject: '数学',
        description: '变量、方程和不等式基础',
        difficulty: 'medium' as const,
        prerequisites: ['math_basic_arithmetic', 'math_fractions'],
        related: ['math_linear_equations', 'math_quadratic_equations']
      },
      {
        id: 'math_linear_equations',
        name: '线性方程',
        type: 'concept' as const,
        subject: '数学',
        description: '一元一次方程和线性方程组',
        difficulty: 'medium' as const,
        prerequisites: ['math_algebra_basics'],
        related: ['math_quadratic_equations', 'math_systems_equations'],
        formulas: ['ax + b = 0', 'ax + by = c']
      },
      {
        id: 'math_quadratic_equations',
        name: '二次方程',
        type: 'concept' as const,
        subject: '数学',
        description: '一元二次方程及其解法',
        difficulty: 'medium' as const,
        prerequisites: ['math_algebra_basics', 'math_linear_equations'],
        related: ['math_functions', 'math_graphing'],
        formulas: ['ax² + bx + c = 0', 'x = (-b ± √(b²-4ac))/(2a)']
      },
      {
        id: 'math_functions',
        name: '函数',
        type: 'concept' as const,
        subject: '数学',
        description: '函数的概念、性质和图像',
        difficulty: 'medium' as const,
        prerequisites: ['math_algebra_basics', 'math_quadratic_equations'],
        related: ['math_calculus', 'math_graphing'],
        examples: ['f(x) = x²', 'f(x) = sin(x)', 'f(x) = e^x']
      },
      {
        id: 'math_calculus',
        name: '微积分',
        type: 'concept' as const,
        subject: '数学',
        description: '导数、积分及其应用',
        difficulty: 'hard' as const,
        prerequisites: ['math_functions', 'math_limits'],
        related: ['math_derivatives', 'math_integrals'],
        formulas: ["f'(x) = lim(h→0) [f(x+h) - f(x)]/h", "∫f(x)dx = F(x) + C"]
      },
      {
        id: 'math_derivatives',
        name: '导数',
        type: 'formula' as const,
        subject: '数学',
        description: '导数的定义和计算方法',
        difficulty: 'hard' as const,
        prerequisites: ['math_calculus', 'math_limits'],
        related: ['math_integrals', 'math_applications'],
        formulas: ["(x^n)' = nx^(n-1)", "(sin x)' = cos x", "(e^x)' = e^x"]
      },
      {
        id: 'math_integrals',
        name: '积分',
        type: 'formula' as const,
        subject: '数学',
        description: '积分的定义和计算方法',
        difficulty: 'hard' as const,
        prerequisites: ['math_calculus', 'math_derivatives'],
        related: ['math_derivatives', 'math_applications'],
        formulas: ['∫x^n dx = x^(n+1)/(n+1) + C', '∫sin x dx = -cos x + C']
      },
      {
        id: 'math_taylor_series',
        name: '泰勒级数',
        type: 'formula' as const,
        subject: '数学',
        description: '泰勒级数展开及其应用',
        difficulty: 'hard' as const,
        prerequisites: ['math_calculus', 'math_derivatives'],
        related: ['math_approximation', 'math_series'],
        formulas: ['f(x) = f(a) + f\'(a)(x-a) + f\'\'(a)(x-a)²/2! + ...']
      }
    ];

    // 添加节点
    for (const concept of basicConcepts) {
      this.addNode({
        ...concept,
        examples: (concept as any).examples || [],
        formulas: (concept as any).formulas || [],
        applications: (concept as any).applications || [],
        confidence: 0.9,
        timestamp: new Date()
      });
    }

    // 添加关系
    this.addRelation({
      id: 'math_arithmetic_to_fractions',
      source: 'math_basic_arithmetic',
      target: 'math_fractions',
      type: 'prerequisite',
      strength: 0.9,
      description: '基础算术是学习分数的前提',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'math_algebra_to_linear',
      source: 'math_algebra_basics',
      target: 'math_linear_equations',
      type: 'prerequisite',
      strength: 0.95,
      description: '代数基础是学习线性方程的前提',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'math_linear_to_quadratic',
      source: 'math_linear_equations',
      target: 'math_quadratic_equations',
      type: 'prerequisite',
      strength: 0.8,
      description: '线性方程是学习二次方程的基础',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'math_functions_to_calculus',
      source: 'math_functions',
      target: 'math_calculus',
      type: 'prerequisite',
      strength: 0.95,
      description: '函数概念是学习微积分的基础',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'math_derivatives_to_taylor',
      source: 'math_derivatives',
      target: 'math_taylor_series',
      type: 'prerequisite',
      strength: 0.9,
      description: '导数是理解泰勒级数的关键',
      timestamp: new Date()
    });
  }

  /**
   * 添加物理知识点
   */
  private addPhysicsKnowledge(): void {
    const physicsConcepts = [
      {
        id: 'physics_mechanics_basics',
        name: '力学基础',
        type: 'concept' as const,
        subject: '物理',
        description: '力、质量、运动等基本概念',
        difficulty: 'medium' as const,
        prerequisites: [],
        related: ['physics_newton_laws', 'physics_kinematics'],
        formulas: ['F = ma', 'p = mv']
      },
      {
        id: 'physics_newton_laws',
        name: '牛顿运动定律',
        type: 'theorem' as const,
        subject: '物理',
        description: '牛顿三定律及其应用',
        difficulty: 'medium' as const,
        prerequisites: ['physics_mechanics_basics'],
        related: ['physics_kinematics', 'physics_dynamics'],
        formulas: ['F = ma', 'F₁₂ = -F₂₁']
      },
      {
        id: 'physics_energy',
        name: '能量',
        type: 'concept' as const,
        subject: '物理',
        description: '动能、势能、能量守恒',
        difficulty: 'medium' as const,
        prerequisites: ['physics_mechanics_basics'],
        related: ['physics_work', 'physics_power'],
        formulas: ['KE = ½mv²', 'PE = mgh', 'E = KE + PE']
      },
      {
        id: 'physics_work',
        name: '功',
        type: 'concept' as const,
        subject: '物理',
        description: '功的定义和计算',
        difficulty: 'medium' as const,
        prerequisites: ['physics_energy', 'physics_mechanics_basics'],
        related: ['physics_power', 'physics_energy'],
        formulas: ['W = F·d·cosθ', 'W = ΔKE']
      },
      {
        id: 'physics_power',
        name: '功率',
        type: 'concept' as const,
        subject: '物理',
        description: '功率的定义和计算',
        difficulty: 'easy' as const,
        prerequisites: ['physics_work', 'physics_energy'],
        related: ['physics_work', 'physics_energy'],
        formulas: ['P = W/t', 'P = F·v']
      }
    ];

    for (const concept of physicsConcepts) {
      this.addNode({
        ...concept,
        examples: (concept as any).examples || [],
        formulas: (concept as any).formulas || [],
        applications: (concept as any).applications || [],
        confidence: 0.9,
        timestamp: new Date()
      });
    }

    // 添加物理关系
    this.addRelation({
      id: 'physics_mechanics_to_newton',
      source: 'physics_mechanics_basics',
      target: 'physics_newton_laws',
      type: 'prerequisite',
      strength: 0.9,
      description: '力学基础是理解牛顿定律的前提',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'physics_energy_to_work',
      source: 'physics_energy',
      target: 'physics_work',
      type: 'related',
      strength: 0.85,
      description: '能量和功密切相关',
      timestamp: new Date()
    });
  }

  /**
   * 添加化学知识点
   */
  private addChemistryKnowledge(): void {
    const chemistryConcepts = [
      {
        id: 'chemistry_atoms',
        name: '原子结构',
        type: 'concept' as const,
        subject: '化学',
        description: '原子的基本结构和组成',
        difficulty: 'medium' as const,
        prerequisites: [],
        related: ['chemistry_elements', 'chemistry_periodic_table']
      },
      {
        id: 'chemistry_chemical_bonds',
        name: '化学键',
        type: 'concept' as const,
        subject: '化学',
        description: '离子键、共价键等化学键类型',
        difficulty: 'medium' as const,
        prerequisites: ['chemistry_atoms'],
        related: ['chemistry_molecules', 'chemistry_reactions'],
        examples: ['NaCl中的离子键', 'H₂O中的共价键']
      },
      {
        id: 'chemistry_reactions',
        name: '化学反应',
        type: 'concept' as const,
        subject: '化学',
        description: '化学反应的基本概念和类型',
        difficulty: 'medium' as const,
        prerequisites: ['chemistry_chemical_bonds', 'chemistry_molecules'],
        related: ['chemistry_equilibrium', 'chemistry_thermodynamics'],
        examples: ['燃烧反应', '酸碱中和', '氧化还原反应']
      }
    ];

    for (const concept of chemistryConcepts) {
      this.addNode({
        ...concept,
        examples: (concept as any).examples || [],
        formulas: (concept as any).formulas || [],
        applications: (concept as any).applications || [],
        confidence: 0.9,
        timestamp: new Date()
      });
    }

    // 添加化学关系
    this.addRelation({
      id: 'chemistry_atoms_to_bonds',
      source: 'chemistry_atoms',
      target: 'chemistry_chemical_bonds',
      type: 'prerequisite',
      strength: 0.9,
      description: '理解原子结构是学习化学键的基础',
      timestamp: new Date()
    });
  }

  /**
   * 添加生物知识点
   */
  private addBiologyKnowledge(): void {
    const biologyConcepts = [
      {
        id: 'biology_cell',
        name: '细胞',
        type: 'concept' as const,
        subject: '生物',
        description: '生命的基本单位，包含细胞膜、细胞质和细胞核',
        difficulty: 'medium' as const,
        prerequisites: [],
        related: ['biology_respiration', 'biology_photosynthesis'],
        examples: ['动物细胞', '植物细胞', '细菌细胞']
      },
      {
        id: 'biology_respiration',
        name: '呼吸作用',
        type: 'concept' as const,
        subject: '生物',
        description: '生物体将有机物分解并释放能量的过程',
        difficulty: 'medium' as const,
        prerequisites: ['biology_cell'],
        related: ['biology_cell', 'biology_photosynthesis'],
        examples: ['有氧呼吸', '无氧呼吸', '糖酵解']
      },
      {
        id: 'biology_photosynthesis',
        name: '光合作用',
        type: 'concept' as const,
        subject: '生物',
        description: '植物利用光能将二氧化碳和水转化为有机物的过程',
        difficulty: 'medium' as const,
        prerequisites: ['biology_cell'],
        related: ['biology_cell', 'biology_respiration'],
        examples: ['光反应', '暗反应', '卡尔文循环']
      },
      {
        id: 'biology_dna',
        name: 'DNA',
        type: 'concept' as const,
        subject: '生物',
        description: '脱氧核糖核酸，携带遗传信息的分子',
        difficulty: 'hard' as const,
        prerequisites: ['biology_cell'],
        related: ['biology_gene', 'biology_protein'],
        examples: ['双螺旋结构', '碱基对', '基因序列']
      },
      {
        id: 'biology_gene',
        name: '基因',
        type: 'concept' as const,
        subject: '生物',
        description: 'DNA上携带遗传信息的片段',
        difficulty: 'medium' as const,
        prerequisites: ['biology_dna'],
        related: ['biology_dna', 'biology_protein'],
        examples: ['显性基因', '隐性基因', '等位基因']
      }
    ];

    for (const concept of biologyConcepts) {
      this.addNode({
        ...concept,
        examples: concept.examples || [],
        formulas: [],
        applications: [],
        confidence: 0.9,
        timestamp: new Date()
      });
    }

    // 添加生物关系
    this.addRelation({
      id: 'biology_cell_to_respiration',
      source: 'biology_cell',
      target: 'biology_respiration',
      type: 'prerequisite',
      strength: 0.9,
      description: '理解细胞是学习呼吸作用的基础',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'biology_cell_to_photosynthesis',
      source: 'biology_cell',
      target: 'biology_photosynthesis',
      type: 'prerequisite',
      strength: 0.9,
      description: '理解细胞是学习光合作用的基础',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'biology_respiration_to_photosynthesis',
      source: 'biology_respiration',
      target: 'biology_photosynthesis',
      type: 'related',
      strength: 0.8,
      description: '呼吸作用和光合作用是相反的过程',
      timestamp: new Date()
    });
  }

  /**
   * 添加编程知识点
   */
  private addProgrammingKnowledge(): void {
    const programmingConcepts = [
      {
        id: 'programming_basics',
        name: '编程基础',
        type: 'concept' as const,
        subject: '编程',
        description: '变量、数据类型、控制结构等基础概念',
        difficulty: 'easy' as const,
        prerequisites: [],
        related: ['programming_algorithms', 'programming_data_structures']
      },
      {
        id: 'programming_algorithms',
        name: '算法',
        type: 'concept' as const,
        subject: '编程',
        description: '常见算法和算法设计方法',
        difficulty: 'medium' as const,
        prerequisites: ['programming_basics'],
        related: ['programming_sorting', 'programming_searching'],
        examples: ['二分查找', '快速排序', '动态规划']
      },
      {
        id: 'programming_data_structures',
        name: '数据结构',
        type: 'concept' as const,
        subject: '编程',
        description: '常见数据结构及其应用',
        difficulty: 'medium' as const,
        prerequisites: ['programming_basics'],
        related: ['programming_algorithms', 'programming_arrays'],
        examples: ['数组', '链表', '栈', '队列', '树', '图']
      },
      {
        id: 'programming_sorting',
        name: '排序算法',
        type: 'algorithm' as const,
        subject: '编程',
        description: '各种排序算法的实现和比较',
        difficulty: 'medium' as const,
        prerequisites: ['programming_algorithms', 'programming_arrays'],
        related: ['programming_algorithms', 'programming_complexity'],
        examples: ['冒泡排序', '选择排序', '插入排序', '快速排序', '归并排序']
      }
    ];

    for (const concept of programmingConcepts) {
      this.addNode({
        ...concept,
        examples: (concept as any).examples || [],
        formulas: (concept as any).formulas || [],
        applications: (concept as any).applications || [],
        confidence: 0.9,
        timestamp: new Date()
      });
    }

    // 添加编程关系
    this.addRelation({
      id: 'programming_basics_to_algorithms',
      source: 'programming_basics',
      target: 'programming_algorithms',
      type: 'prerequisite',
      strength: 0.95,
      description: '编程基础是学习算法的前提',
      timestamp: new Date()
    });

    this.addRelation({
      id: 'programming_algorithms_to_sorting',
      source: 'programming_algorithms',
      target: 'programming_sorting',
      type: 'prerequisite',
      strength: 0.9,
      description: '算法基础是理解排序算法的关键',
      timestamp: new Date()
    });
  }

  /**
   * 添加知识节点
   */
  private addNode(node: KnowledgeNode): void {
    this.nodes.set(node.id, node);
  }

  /**
   * 添加知识关系
   */
  private addRelation(relation: KnowledgeRelation): void {
    this.relations.set(relation.id, relation);
  }

  /**
   * 搜索知识图谱
   */
  async searchKnowledge(query: string, subject?: string): Promise<SearchResult> {
    if (!this.initialized) {
      await this.initializeKnowledgeBase();
    }

    try {
      const queryLower = query.toLowerCase();
      const matchedNodes: KnowledgeNode[] = [];
      const matchedRelations: KnowledgeRelation[] = [];

      // 增强搜索逻辑
      for (const node of this.nodes.values()) {
        if (subject && node.subject !== subject) continue;

        const nameMatch = node.name.toLowerCase().includes(queryLower);
        const descMatch = node.description.toLowerCase().includes(queryLower);
        const keywordMatch = this.checkKeywords(queryLower, node);
        
        // 检查例子匹配
        const examplesMatch = node.examples && node.examples.some(ex =>
          ex.toLowerCase().includes(queryLower)
        );

        // 计算匹配分数
        let matchScore = 0;
        if (nameMatch) matchScore += 3;
        if (descMatch) matchScore += 2;
        if (keywordMatch) matchScore += 1;
        if (examplesMatch) matchScore += 1;

        if (matchScore > 0) {
          matchedNodes.push(node);
        }
      }

      // 获取相关关系
      const nodeIds = new Set(matchedNodes.map(n => n.id));
      for (const relation of this.relations.values()) {
        if (nodeIds.has(relation.source) || nodeIds.has(relation.target)) {
          matchedRelations.push(relation);
        }
      }

      // 生成学习路径
      const paths = this.generateLearningPaths(matchedNodes, matchedRelations);

      // 生成建议
      const suggestions = this.generateSuggestions(matchedNodes, query);

      const result: SearchResult = {
        nodes: matchedNodes,
        relations: matchedRelations,
        paths,
        confidence: this.calculateSearchConfidence(matchedNodes, query),
        suggestions
      };

      logger.info('Knowledge search completed', {
        query,
        subject,
        nodesFound: matchedNodes.length,
        relationsFound: matchedRelations.length,
        pathsGenerated: paths.length,
        confidence: result.confidence,
        timestamp: new Date().toISOString()
      });

      return result;
    } catch (error) {
      logger.error('Knowledge search failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        query,
        subject,
        timestamp: new Date().toISOString()
      });

      return {
        nodes: [],
        relations: [],
        confidence: 0,
        suggestions: ['搜索过程中出现错误，请稍后重试']
      };
    }
  }

  /**
   * 检查关键词匹配
   */
  private checkKeywords(query: string, node: KnowledgeNode): boolean {
    const keywords = this.extractKeywords(query);
    const nodeText = `${node.name} ${node.description} ${node.examples?.join(' ') || ''}`.toLowerCase();
    
    // 改进关键词匹配逻辑
    let matchCount = 0;
    for (const keyword of keywords) {
      if (nodeText.includes(keyword)) {
        matchCount++;
      }
    }
    
    // 至少匹配一个关键词，但优先匹配更多的
    return matchCount > 0;
  }

  /**
   * 提取查询关键词
   */
  private extractKeywords(query: string): string[] {
    // 改进的关键词提取
    const keywords = query
      .toLowerCase()
      .replace(/[^\w\s\u4e00-\u9fa5]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 1);
    
    // 添加一些特殊处理
    const processedKeywords: string[] = [];
    for (const keyword of keywords) {
      processedKeywords.push(keyword);
      
      // 对于复合词，也添加其组成部分
      if (keyword.length > 4) {
        for (let i = 0; i < keyword.length - 1; i++) {
          const subWord = keyword.substring(i, i + 2);
          if (subWord.length >= 2) {
            processedKeywords.push(subWord);
          }
        }
      }
    }
    
    return [...new Set(processedKeywords)];
  }

  /**
   * 生成学习路径
   */
  private generateLearningPaths(nodes: KnowledgeNode[], relations: KnowledgeRelation[]): KnowledgePath[] {
    const paths: KnowledgePath[] = [];
    
    // 为每个节点生成到相关节点的学习路径
    for (const startNode of nodes) {
      for (const relation of relations) {
        if (relation.source === startNode.id && relation.type === 'prerequisite') {
          const targetNode = this.nodes.get(relation.target);
          if (targetNode) {
            const path: KnowledgePath = {
              id: `path_${startNode.id}_${targetNode.id}`,
              start: startNode.id,
              end: targetNode.id,
              nodes: [startNode.id, targetNode.id],
              relations: [relation.id],
              difficulty: this.calculatePathDifficulty([startNode, targetNode]),
              estimatedTime: this.estimateLearningTime([startNode, targetNode]),
              description: `从${startNode.name}到${targetNode.name}的学习路径`,
              confidence: relation.strength
            };
            paths.push(path);
          }
        }
      }
    }

    return paths.sort((a, b) => b.confidence - a.confidence).slice(0, 5); // 返回前5个最相关的路径
  }

  /**
   * 计算路径难度
   */
  private calculatePathDifficulty(nodes: KnowledgeNode[]): 'easy' | 'medium' | 'hard' {
    const difficultyScores = { easy: 1, medium: 2, hard: 3 };
    const avgScore = nodes.reduce((sum, node) => sum + difficultyScores[node.difficulty], 0) / nodes.length;
    
    if (avgScore <= 1.5) return 'easy';
    if (avgScore <= 2.5) return 'medium';
    return 'hard';
  }

  /**
   * 估算学习时间
   */
  private estimateLearningTime(nodes: KnowledgeNode[]): number {
    const timePerDifficulty = { easy: 30, medium: 60, hard: 90 }; // 分钟
    return nodes.reduce((sum, node) => sum + timePerDifficulty[node.difficulty], 0);
  }

  /**
   * 计算搜索置信度
   */
  private calculateSearchConfidence(nodes: KnowledgeNode[], query: string): number {
    if (nodes.length === 0) return 0;
    
    const queryLower = query.toLowerCase();
    let totalScore = 0;
    
    for (const node of nodes) {
      let score = 0;
      
      // 名称匹配权重最高
      if (node.name.toLowerCase().includes(queryLower)) {
        score += 0.5;
      }
      
      // 描述匹配
      if (node.description.toLowerCase().includes(queryLower)) {
        score += 0.3;
      }
      
      // 关键词匹配
      if (this.checkKeywords(queryLower, node)) {
        score += 0.2;
      }
      
      totalScore += score;
    }
    
    return Math.min(1, totalScore / nodes.length);
  }

  /**
   * 生成学习建议
   */
  private generateSuggestions(nodes: KnowledgeNode[], query: string): string[] {
    const suggestions: string[] = [];
    
    if (nodes.length === 0) {
      suggestions.push('尝试使用更具体的关键词搜索');
      suggestions.push('可以尝试搜索相关的基础概念');
      return suggestions;
    }

    // 基于匹配的节点生成建议
    const hasEasy = nodes.some(n => n.difficulty === 'easy');
    const hasMedium = nodes.some(n => n.difficulty === 'medium');
    const hasHard = nodes.some(n => n.difficulty === 'hard');

    if (hasEasy && !hasMedium && !hasHard) {
      suggestions.push('您已经掌握了基础概念，可以尝试学习更深入的内容');
    } else if (hasEasy && hasMedium && !hasHard) {
      suggestions.push('建议先巩固基础概念，然后逐步学习中等难度的内容');
    } else if (hasHard && !hasEasy && !hasMedium) {
      suggestions.push('这些内容比较高级，建议先学习相关的基础知识');
    }

    // 基于前置条件生成建议
    for (const node of nodes) {
      if (node.prerequisites.length > 0) {
        const missingPrereqs = node.prerequisites.filter(prereq =>
          !nodes.some(n => n.id === prereq)
        );
        
        if (missingPrereqs.length > 0) {
          suggestions.push(`学习"${node.name}"前，建议先掌握相关的基础知识`);
        }
      }
    }

    return suggestions;
  }
}

export const knowledgeGraphService = new KnowledgeGraphService();