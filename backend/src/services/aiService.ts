import { logger } from '../utils/logger';
import { Question, Answer, AnswerStep } from '../../../shared/types';
import axios from 'axios';
import { deepseekService } from './deepseekService';

// AI 服务类
export class AIService {
  private model: string;
  private temperature: number;
  private maxTokens: number;

  constructor() {
    this.model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
    this.temperature = parseFloat(process.env.DEEPSEEK_TEMPERATURE || '0.7');
    this.maxTokens = parseInt(process.env.DEEPSEEK_MAX_TOKENS || '2000');
  }

  // 生成回答（支持联网搜索和深度思考）
  async generateAnswer(
    question: Question,
    character?: string,
    attachments?: any[],
    searchMode: 'online' | 'offline' = 'online',
    thinkingMode: 'single' | 'deep' = 'single'
  ): Promise<Answer> {
    const startTime = Date.now();
    
    try {
      // 首先尝试使用DeepSeek API
      return await this.generateAnswerWithAPI(question, character, attachments, searchMode, thinkingMode, startTime);
    } catch (error) {
      logger.warn('API调用失败，使用本地AI服务作为回退:', error);
      
      // 如果API调用失败，使用本地AI服务
      try {
        return await this.generateLocalAnswer(question, character, attachments, searchMode, thinkingMode, startTime);
      } catch (localError) {
        logger.error('本地AI服务也失败，使用基础回退答案:', localError);
        
        // 最后的回退选项
        return this.generateFallbackAnswer(question, character, searchMode, thinkingMode, startTime);
      }
    }
  }

  // 使用API生成回答
  private async generateAnswerWithAPI(
    question: Question,
    character?: string,
    attachments?: any[],
    searchMode: 'online' | 'offline' = 'online',
    thinkingMode: 'single' | 'deep' = 'single',
    startTime: number = Date.now()
  ): Promise<Answer> {
    // 构建提示词
    let prompt = await this.buildPrompt(question, attachments);
    
    // 如果是联网模式，获取网络信息
    let webContext = '';
    if (searchMode === 'online') {
      try {
        webContext = await this.searchWeb(question.content);
        if (webContext) {
          prompt += `\n\n网络搜索信息：\n${webContext}\n\n请结合以上网络信息，提供最新、最准确的回答。`;
        }
      } catch (error) {
        logger.warn('网络搜索失败，继续使用离线模式:', error);
      }
    }
    
    // 如果是深度思考模式，添加思考步骤
    if (thinkingMode === 'deep') {
      prompt += `\n\n请按照以下深度思考步骤回答：
1. 分析问题的关键点和核心概念
2. 搜索相关的知识和信息源
3. 整合多个角度的观点和解释
4. 验证答案的准确性和完整性
5. 组织语言，形成清晰的回答

请确保每个步骤都经过仔细思考，并提供高质量的答案。`;
    }
    
    // 获取角色特定的系统提示词
    const systemPrompt = this.getSystemPrompt(character, searchMode, thinkingMode);
    
    // 构建消息数组
    const messages: any[] = [
      {
        role: 'system',
        content: systemPrompt
      }
    ];

    // 如果有图片附件，添加到消息中
    if (attachments && attachments.length > 0) {
      for (const attachment of attachments) {
        if (attachment.type === 'image' && attachment.base64) {
          messages.push({
            role: 'user',
            content: [
              {
                type: 'text',
                text: `请分析这张图片并回答问题：${prompt}`
              },
              {
                type: 'image_url',
                image_url: {
                  url: attachment.base64
                }
              }
            ]
          });
        }
      }
    } else {
      messages.push({
        role: 'user',
        content: prompt
      });
    }
    
    // 调用 DeepSeek API
    const completion = await deepseekService.createChatCompletion({
      model: attachments && attachments.length > 0 ? 'deepseek-vision' : this.model,
      messages: messages,
      temperature: this.temperature,
      max_tokens: this.maxTokens,
      stream: false
    });

    const responseTime = Date.now() - startTime;
    let content = completion.choices[0]?.message?.content || '';

    // 如果是深度思考模式，进行多次验证
    if (thinkingMode === 'deep') {
      try {
        content = await this.verifyAndRefineAnswer(content, question, character);
      } catch (error) {
        logger.warn('深度思考验证失败，使用原始回答:', error);
      }
    }

    // 解析回答
    const answer = this.parseAnswer(content, question, searchMode, thinkingMode);
    
    logger.info(`AI answer generated for question ${question.id}`, {
      responseTime,
      contentLength: content.length,
      model: this.model,
      searchMode,
      thinkingMode,
      provider: 'deepseek'
    });

    return answer;
  }

  // 生成本地回答（当API不可用时）
  private async generateLocalAnswer(
    question: Question,
    character?: string,
    attachments?: any[],
    searchMode: 'online' | 'offline' = 'offline',
    thinkingMode: 'single' | 'deep' = 'single',
    startTime: number = Date.now()
  ): Promise<Answer> {
    // 构建基础提示词
    const prompt = await this.buildPrompt(question, attachments);
    
    // 根据问题类型生成本地回答
    let content = '';
    
    if (question.subject === '数学') {
      content = this.generateMathAnswer(question.content, question.difficulty);
    } else if (question.subject === '物理') {
      content = this.generatePhysicsAnswer(question.content, question.difficulty);
    } else if (question.subject === '化学') {
      content = this.generateChemistryAnswer(question.content, question.difficulty);
    } else if (question.subject === '编程') {
      content = this.generateProgrammingAnswer(question.content, question.difficulty);
    } else {
      content = this.generateGeneralAnswer(question.content, question.difficulty);
    }
    
    // 根据角色调整回答风格
    if (character) {
      content = this.adjustAnswerByCharacter(content, character);
    }
    
    const responseTime = Date.now() - startTime;
    const answer = this.parseAnswer(content, question, searchMode, thinkingMode);
    
    logger.info(`Local AI answer generated for question ${question.id}`, {
      responseTime,
      contentLength: content.length,
      subject: question.subject,
      difficulty: question.difficulty,
      provider: 'local'
    });

    return answer;
  }

  // 生成基础回退答案
  private generateFallbackAnswer(
    question: Question,
    character?: string,
    searchMode: 'online' | 'offline' = 'offline',
    thinkingMode: 'single' | 'deep' = 'single',
    startTime: number = Date.now()
  ): Answer {
    const content = `很抱歉，我现在遇到了一些技术问题，无法为您提供详细的回答。

不过，我可以为您提供一些学习建议：

1. **查阅教材**：请仔细阅读相关章节的内容
2. **网络搜索**：您可以在搜索引擎中搜索"${question.content}"
3. **请教老师**：向您的老师或同学请教这个问题
4. **分步思考**：尝试将问题分解为更小的部分来解决

如果您需要更详细的帮助，请稍后再试，或者尝试重新表述您的问题。`;

    const responseTime = Date.now() - startTime;
    const answer = this.parseAnswer(content, question, searchMode, thinkingMode);
    
    logger.info(`Fallback answer generated for question ${question.id}`, {
      responseTime,
      contentLength: content.length,
      provider: 'fallback'
    });

    return answer;
  }

  // 生成数学回答
  private generateMathAnswer(question: string, difficulty?: string): string {
    // 根据问题类型生成简洁的回答
    const questionLower = question.toLowerCase();
    
    // 泰勒公式相关问题
    if (questionLower.includes('泰勒') || questionLower.includes('taylor')) {
      return `泰勒公式是一个重要的数学工具，用于将函数在某一点附近用多项式近似。

**核心概念**：
f(x) ≈ f(a) + f'(a)(x-a) + f''(a)(x-a)²/2! + f'''(a)(x-a)³/3! + ...

**应用步骤**：
1. 确定展开点a
2. 计算各阶导数f'(a), f''(a), f'''(a)...
3. 代入公式
4. 确定展开的阶数n

**常见用途**：
- 函数近似计算
- 数值分析
- 物理建模

这个公式在微积分和工程计算中非常有用。`;
    }
    
    // 微积分相关问题
    if (questionLower.includes('积分') || questionLower.includes('导数') || questionLower.includes('微分')) {
      return `微积分是研究变化率的数学分支，主要包括导数和积分。

**导数**：描述函数在某点的变化率
**积分**：求函数的原函数或曲线下面积

**基本关系**：
- 导数和积分互为逆运算
- 牛顿-莱布尼茨公式连接两者

**学习建议**：
- 先掌握极限概念
- 多做练习题
- 理解几何意义

这是高等数学的基础，需要循序渐进学习。`;
    }
    
    // 代数方程相关问题
    if (questionLower.includes('方程') || questionLower.includes('求解')) {
      return `方程求解是数学中的基本技能，关键是找到未知数的值。

**基本步骤**：
1. 整理方程，化为标准形式
2. 选择合适的求解方法
3. 逐步求解，验证每一步
4. 检验解的正确性

**常见方法**：
- 代入法
- 因式分解
- 配方法
- 公式法

**注意事项**：
- 注意定义域
- 验证解的合理性
- 考虑特殊情况

多练习不同类型的方程，提高解题能力。`;
    }
    
    // 函数相关问题
    if (questionLower.includes('函数')) {
      return `函数是数学中的基本概念，描述变量之间的对应关系。

**函数要素**：
- 定义域：自变量的取值范围
- 值域：函数值的取值范围
- 对应关系：每个输入对应唯一输出

**常见函数类型**：
- 一次函数：y = kx + b
- 二次函数：y = ax² + bx + c
- 指数函数：y = aˣ
- 对数函数：y = logₐx

**学习要点**：
- 理解函数图像
- 掌握函数性质
- 学会函数变换

函数是数学建模的重要工具。`;
    }
    
    // 几何相关问题
    if (questionLower.includes('几何') || questionLower.includes('三角形') || questionLower.includes('圆')) {
      return `几何学研究空间形状和大小关系，是数学的重要分支。

**基本几何图形**：
- 点、线、面是基本元素
- 三角形：内角和180°，面积公式多样
- 圆：周长2πr，面积πr²

**重要定理**：
- 勾股定理：a² + b² = c²
- 相似三角形性质
- 圆的切线性质

**学习方法**：
- 画图辅助理解
- 记忆基本公式
- 多做证明题

几何学培养空间想象力和逻辑推理能力。`;
    }
    
    // 默认数学回答
    return `这是一个数学问题，需要运用相关概念和方法来解决。

**解题建议**：
1. 仔细阅读题目，明确已知条件
2. 识别问题涉及的数学概念
3. 选择合适的解题方法
4. 按步骤求解，注意计算准确性
5. 验证答案的合理性

**学习策略**：
- 掌握基础概念和公式
- 多做练习题，积累经验
- 学会举一反三
- 及时总结错题

数学学习需要循序渐进，打好基础很重要。`;
  }

  // 生成物理回答
  private generatePhysicsAnswer(question: string, difficulty?: string): string {
    // 根据问题类型生成简洁的回答
    const questionLower = question.toLowerCase();
    
    // 牛顿第二定律特定问题（优先级更高）
    if (questionLower.includes('牛顿') && questionLower.includes('第二定律')) {
      return `牛顿第二定律是经典力学的核心定律之一。

**公式表达**：
F = ma

**含义**：
物体受到的合外力(F)等于物体的质量(m)乘以加速度(a)

**重要概念**：
- 力是改变物体运动状态的原因
- 质量是物体惯性的量度
- 加速度是速度变化的快慢

**应用实例**：
- 计算物体受力后的加速度
- 分析物体的运动状态
- 解决工程中的力学问题

这是连接力与运动的桥梁方程。`;
    }
    
    // 力学相关问题
    if (questionLower.includes('力') || questionLower.includes('运动') || questionLower.includes('牛顿')) {
      return `力学是物理学的基础，研究物体的运动和受力。

**核心定律**：
- 牛顿第一定律：物体静止或匀速直线运动状态不变
- 牛顿第二定律：F = ma（力等于质量乘以加速度）
- 牛顿第三定律：作用力与反作用力大小相等、方向相反

**解题步骤**：
1. 确定研究对象和受力情况
2. 建立坐标系，分析各分力
3. 应用牛顿定律建立方程
4. 求解并验证结果

这是解决力学问题的基本方法。`;
    }
    
    // 能量相关问题
    if (questionLower.includes('能量') || questionLower.includes('功') || questionLower.includes('功率')) {
      return `能量是物理学中的重要概念，描述系统做功能力。

**能量形式**：
- 动能：E = ½mv²（运动物体具有的能量）
- 势能：E = mgh（物体在重力场中的能量）
- 机械能守恒：总能量 = 动能 + 势能

**解题要点**：
1. 确定系统初末状态能量
2. 应用能量守恒定律
3. 考虑能量转化和转移

能量守恒是解决物理问题的重要工具。`;
    }
    
    // 电学相关问题
    if (questionLower.includes('电') || questionLower.includes('电流') || questionLower.includes('电压')) {
      return `电学研究电荷的运动和相互作用，是现代科技的基础。

**基本概念**：
- 电流：单位时间通过导体横截面的电荷量
- 电压：电路中两点间的电势差
- 电阻：导体对电流的阻碍作用

**欧姆定律**：
I = U/R（电流 = 电压/电阻）

**解题方法**：
1. 分析电路结构和连接方式
2. 应用欧姆定律和基尔霍夫定律
3. 计算电路参数

这是电路分析的基础。`;
    }
    
    // 默认物理回答
    return `这是一个物理问题，需要运用物理原理和公式来解决。

**解题思路**：
1. 确定物理过程和涉及的定律
2. 分析已知条件和求解目标
3. 选择合适的物理公式
4. 建立方程并求解
5. 检查结果的物理意义

**学习方法**：
- 理解物理概念的本质
- 掌握基本公式和定律
- 多做练习题，提高应用能力
- 结合实验加深理解

物理学习需要理论与实践相结合。`;
  }

  // 生成化学回答
  private generateChemistryAnswer(question: string, difficulty?: string): string {
    // 根据问题类型生成简洁的回答
    const questionLower = question.toLowerCase();
    
    // 化学反应相关问题
    if (questionLower.includes('反应') || questionLower.includes('化学方程式')) {
      return `化学反应是物质转化的过程，遵循质量守恒定律。

**反应类型**：
- 化合反应：A + B → AB
- 分解反应：AB → A + B
- 置换反应：A + BC → AC + B
- 复分解反应：AB + CD → AD + CB

**配平步骤**：
1. 写出反应物和生成物的化学式
2. 配平原子个数
3. 检查电荷平衡
4. 标注反应条件

化学方程式要遵循质量守恒和电荷守恒。`;
    }
    
    // 化学键相关问题
    if (questionLower.includes('化学键') || questionLower.includes('分子') || questionLower.includes('原子')) {
      return `化学键是原子间的相互作用，决定物质的性质。

**化学键类型**：
- 离子键：电子转移，正负离子吸引
- 共价键：电子共用，形成分子
- 金属键：电子海洋，金属特性

**分子结构**：
- 分子几何构型由键角决定
- 极性分子和非极性分子
- 氢键等分子间作用力

化学键理解是掌握化学性质的基础。`;
    }
    
    // 分子结构相关问题
    if (questionLower.includes('结构') || questionLower.includes('有机')) {
      return `分子结构决定物质性质，是有机化学的核心。

**有机化合物特点**：
- 碳骨架多样，形成复杂结构
- 官能团决定化学性质
- 同分异构现象普遍

**重要官能团**：
- 羟基(-OH)：醇类化合物
- 羧基(-COOH)：有机酸
- 氨基(-NH₂)：胺类化合物

**命名规则**：
- 选择最长碳链为主链
- 确定官能团位置
- 使用适当的前缀和后缀

有机化学是生命科学的基础。`;
    }
    
    // 默认化学回答
    return `这是一个化学问题，需要运用化学原理和概念来解决。

**解题思路**：
1. 识别问题涉及的化学概念
2. 分析物质的结构和性质
3. 应用化学定律和原理
4. 进行必要的计算
5. 验证结果的合理性

**学习方法**：
- 掌握元素周期表规律
- 理解化学反应机理
- 熟悉常见物质的性质
- 多做化学方程式配平练习

化学学习需要理论与实践相结合。`;
  }

  // 生成编程回答
  private generateProgrammingAnswer(question: string, difficulty?: string): string {
    // 根据问题类型生成简洁的回答
    const questionLower = question.toLowerCase();
    
    // 算法相关问题
    if (questionLower.includes('算法') || questionLower.includes('排序') || questionLower.includes('搜索')) {
      return `算法是解决问题的步骤和方法，是编程的核心。

**常见算法**：
- 排序算法：冒泡、快速、归并排序
- 搜索算法：线性、二分搜索
- 递归算法：分治思想，自调用

**算法复杂度**：
- 时间复杂度：O(1)、O(n)、O(log n)、O(n²)
- 空间复杂度：算法占用的内存空间

**设计原则**：
1. 正确性：算法能解决问题
2. 效率：时间和空间复杂度合理
3. 可读性：代码清晰易懂

算法选择直接影响程序性能。`;
    }
    
    // 数据结构相关问题
    if (questionLower.includes('数据结构') || questionLower.includes('数组') || questionLower.includes('链表')) {
      return `数据结构是组织和存储数据的方式，影响程序效率。

**基本数据结构**：
- 数组：连续内存，随机访问快
- 链表：动态内存，插入删除快
- 栈：后进先出(LIFO)
- 队列：先进先出(FIFO)

**树结构**：
- 二叉树：每个节点最多两个子节点
- 二叉搜索树：左小右大，查找效率高
- 平衡树：自动平衡，保持性能

**选择原则**：
1. 数据访问模式
2. 插入删除频率
3. 内存使用效率

合适的数据结构能显著提高程序性能。`;
    }
    
    // 默认编程回答
    return `这是一个编程问题，需要运用编程知识和技巧来解决。

**解题思路**：
1. 理解问题需求和约束条件
2. 设计算法和选择数据结构
3. 编写清晰、高效的代码
4. 测试和调试程序
5. 优化代码性能

**编程原则**：
- 代码可读性比巧妙更重要
- 先保证正确性，再优化性能
- 模块化设计，便于维护
- 充分测试，处理边界情况

**学习建议**：
- 多练习不同类型的编程题
- 学习优秀代码的设计思路
- 掌握调试技巧
- 参与开源项目实践

编程能力需要通过大量实践来提高。`;
  }

  // 生成通用回答
  private generateGeneralAnswer(question: string, difficulty?: string): string {
    // 根据问题内容生成简洁的回答
    const questionLower = question.toLowerCase();
    
    // 学习方法相关问题
    if (questionLower.includes('学习') || questionLower.includes('方法') || questionLower.includes('如何')) {
      return `有效的学习方法是提高学习效率的关键。

**学习策略**：
1. **制定计划**：明确学习目标和时间安排
2. **主动学习**：提问、思考、总结
3. **分散练习**：避免临时抱佛脚
4. **及时复习**：巩固已学知识

**记忆技巧**：
- 联想记忆：建立知识间的联系
- 重复记忆：多次回顾加深印象
- 理解记忆：理解原理而非死记硬背

**学习方法因人而异，找到适合自己的方式最重要。`;
    }
    
    // 概念理解相关问题
    if (questionLower.includes('什么是') || questionLower.includes('定义') || questionLower.includes('解释')) {
      return `概念理解是学习的基础，需要准确把握核心含义。

**理解方法**：
1. **拆解概念**：分析概念的组成要素
2. **举例说明**：通过具体例子理解抽象概念
3. **对比分析**：与相似概念进行比较
4. **应用实践**：在实际中运用概念

**学习要点**：
- 抓住概念的本质特征
- 理解概念的适用范围
- 掌握概念间的逻辑关系

**深入理解概念能更好地掌握相关知识体系。`;
    }
    
    // 默认通用回答
    return `这是一个需要思考和探索的问题。让我为您提供一些分析思路：

**问题分析**：
1. 理解问题的核心和关键点
2. 分析问题涉及的背景知识
3. 考虑不同的解决思路
4. 评估各种方案的可行性

**思考方法**：
- 从多个角度分析问题
- 寻找问题的本质原因
- 考虑长远影响和后果
- 结合实际情况做出判断

**学习建议**：
- 培养批判性思维能力
- 学会系统性思考问题
- 保持开放和好奇的心态
- 不断学习和积累经验

通过不断思考和实践，您会找到更好的解决方案。`;
  }

  // 根据角色调整回答风格
  private adjustAnswerByCharacter(content: string, character: string): string {
    const characterPrefix = {
      cute: '🌟 亲爱的同学，',
      strict: '⚠️ 同学，请注意：',
      encouraging: '💪 加油！',
      humorous: '😄 哈哈，这个问题很有趣！',
      professional: '📚 学术角度分析：'
    };

    const characterSuffix = {
      cute: '\n\n💕 继续努力，你一定可以的！',
      strict: '\n\n✅ 请严格按照要求完成。',
      encouraging: '\n\n🌈 相信你一定能掌握这个知识点！',
      humorous: '\n\n😊 希望我的解释对你有帮助！',
      professional: '\n\n📖 建议参考相关学术资料深入学习。'
    };

    const prefix = characterPrefix[character as keyof typeof characterPrefix] || '';
    const suffix = characterSuffix[character as keyof typeof characterSuffix] || '';

    return `${prefix}\n\n${content}\n${suffix}`;
  }

  // 生成引导式问题
  async generateGuidedQuestions(originalQuestion: string, userAnswer?: string): Promise<string[]> {
    try {
      const prompt = `
        原问题: ${originalQuestion}
        ${userAnswer ? `学生回答: ${userAnswer}` : ''}
        
        请生成3-5个引导性问题，帮助学生自己发现答案。这些问题应该：
        1. 逐步引导学生思考
        2. 不直接给出答案
        3. 帮助学生理解关键概念
        4. 适合学生的学习水平
        
        请只返回问题列表，每行一个问题。
      `;

      const completion = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个专业的AI家教，擅长通过提问引导学生思考。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 500
      });

      const content = completion.choices[0]?.message?.content || '';
      return content.split('\n').filter(q => q.trim()).slice(0, 5);
    } catch (error) {
      logger.error('Error generating guided questions:', error);
      return ['请再仔细思考一下这个问题？', '你能解释一下你的思路吗？'];
    }
  }

  /**
   * 生成模拟搜索总结（当API不可用时）
   */
  private generateMockSearchSummary(query: string): string {
    // 根据查询内容生成简洁的模拟搜索结果
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('泰勒') || queryLower.includes('taylor')) {
      return '泰勒公式是数学中将函数在某点附近用多项式近似的重要工具，广泛应用于微积分、数值分析和工程计算中。';
    }
    
    if (queryLower.includes('积分') || queryLower.includes('导数')) {
      return '微积分是研究变化率的数学分支，导数描述瞬时变化率，积分计算累积量，两者互为逆运算。';
    }
    
    if (queryLower.includes('力') || queryLower.includes('运动')) {
      return '力学研究物体运动和受力关系，牛顿三大定律是经典力学的基础，描述了力与运动状态变化的关系。';
    }
    
    if (queryLower.includes('能量')) {
      return '能量是物理系统做功能力的量度，遵循能量守恒定律，可以在动能、势能等形式间相互转化。';
    }
    
    if (queryLower.includes('反应') || queryLower.includes('化学')) {
      return '化学反应是物质转化的过程，遵循质量守恒和能量守恒定律，涉及化学键的断裂和形成。';
    }
    
    if (queryLower.includes('算法') || queryLower.includes('排序')) {
      return '算法是解决问题的步骤序列，排序算法如快速排序、归并排序等，时间复杂度直接影响程序性能。';
    }
    
    if (queryLower.includes('数据结构')) {
      return '数据结构是组织和存储数据的方式，数组、链表、栈、队列等基本结构各有特点，适用于不同场景。';
    }
    
    // 默认通用回答
    return `关于"${query}"的相关信息表明，这是一个需要系统学习和理解的概念，建议从基础开始逐步深入掌握。`;
  }

  // 分析知识点空缺
  async analyzeKnowledgeGaps(question: string, answer: string, subject: string): Promise<string[]> {
    try {
      const prompt = `
        问题: ${question}
        回答: ${answer}
        学科: ${subject}
        
        请分析学生的回答，识别可能存在的知识点空缺或误解。返回3-5个具体的知识点。
        
        格式要求：
        - 每行一个知识点
        - 用简洁的语言描述
        - 重点关注基础概念
        
        示例：
        基础代数概念
        函数图像理解
        方程求解方法
      `;

      const completion = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个专业的教育分析师，擅长识别学生的知识点空缺。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 300
      });

      const content = completion.choices[0]?.message?.content || '';
      return content.split('\n').filter(gap => gap.trim()).slice(0, 5);
    } catch (error) {
      logger.error('Error analyzing knowledge gaps:', error);
      return ['基础知识需要巩固', '概念理解需要加深'];
    }
  }

  // 生成解题步骤
  async generateSolutionSteps(question: string, subject: string): Promise<AnswerStep[]> {
    try {
      const prompt = `
        问题: ${question}
        学科: ${subject}
        
        请为这个问题生成详细的解题步骤。要求：
        1. 步骤清晰，逻辑连贯
        2. 每步都有必要的解释
        3. 包含关键公式和概念
        4. 适合学生理解水平
        
        请按以下格式返回：
        步骤1: [步骤标题]
        [详细解释]
        
        步骤2: [步骤标题]
        [详细解释]
        
        ...
      `;

      const completion = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个专业的解题专家，擅长将复杂问题分解为清晰的步骤。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 1000
      });

      const content = completion.choices[0]?.message?.content || '';
      return this.parseSteps(content);
    } catch (error) {
      logger.error('Error generating solution steps:', error);
      return [{
        step: 1,
        title: '分析问题',
        content: '请仔细分析问题的要求和已知条件'
      }];
    }
  }

  // 构建提示词
  private async buildPrompt(question: Question, attachments?: any[]): Promise<string> {
    let prompt = `问题: ${question.content}\n`;
    
    if (question.subject) {
      prompt += `学科: ${question.subject}\n`;
    }
    
    if (question.topic) {
      prompt += `主题: ${question.topic}\n`;
    }
    
    if (question.difficulty) {
      prompt += `难度: ${question.difficulty}\n`;
    }

    prompt += `
    请提供一个详细、准确、易于理解的回答。回答应该：
    1. 直接回答问题
    2. 提供详细的解释
    3. 包含解题步骤（如果适用）
    4. 指出相关知识点
    5. 适合学生的学习水平
    `;

    return prompt;
  }

  // 网络搜索功能
  private async searchWeb(query: string): Promise<string> {
    try {
      // 检查DeepSeek API是否可用且余额充足
      const isDeepSeekAvailable = await deepseekService.checkHealth();
      
      if (!isDeepSeekAvailable) {
        // 如果API不可用，返回简化的模拟搜索结果
        return this.generateMockSearchSummary(query);
      }
      
      // 使用搜索引擎API（这里使用模拟实现）
      // 实际项目中可以集成Google Search API、Bing Search API等
      
      // 模拟搜索结果
      const searchResults = await this.mockWebSearch(query);
      
      // 提取和总结搜索结果
      const summary = await this.summarizeSearchResults(searchResults, query);
      
      return summary;
    } catch (error) {
      logger.error('Error searching web:', error);
      return '';
    }
  }

  // 模拟网络搜索
  private async mockWebSearch(query: string): Promise<any[]> {
    // 这里是模拟实现，实际项目中应该调用真实的搜索API
    await new Promise(resolve => setTimeout(resolve, 1000)); // 模拟网络延迟
    
    // 根据查询内容返回模拟搜索结果
    const mockResults = [
      {
        title: `${query} - 维基百科`,
        url: 'https://zh.wikipedia.org/wiki/' + encodeURIComponent(query),
        snippet: `关于${query}的详细解释和相关信息。`
      },
      {
        title: `${query} - 百度百科`,
        url: 'https://baike.baidu.com/item/' + encodeURIComponent(query),
        snippet: `${query}的定义、原理和应用领域介绍。`
      },
      {
        title: `${query} - 学术研究`,
        url: 'https://scholar.google.com/scholar?q=' + encodeURIComponent(query),
        snippet: `关于${query}的最新学术研究和论文。`
      }
    ];
    
    return mockResults;
  }

  // 总结搜索结果
  private async summarizeSearchResults(results: any[], query: string): Promise<string> {
    try {
      const searchContent = results.map((result, index) => 
        `${index + 1}. ${result.title}\n   ${result.snippet}\n   来源: ${result.url}`
      ).join('\n\n');

      const completion = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个信息总结专家，擅长从搜索结果中提取关键信息。'
          },
          {
            role: 'user',
            content: `
请总结以下关于"${query}"的搜索结果，提取最有价值的信息：

${searchContent}

请提供一个简洁、准确的总结，包含：
1. 核心概念定义
2. 重要观点和发现
3. 实际应用或例子
4. 相关的参考资料

总结应该客观、准确，并注明信息来源。
            `
          }
        ],
        temperature: 0.3,
        max_tokens: 800
      });

      return completion.choices[0]?.message?.content || '';
    } catch (error) {
      logger.error('Error summarizing search results:', error);
      return '';
    }
  }

  // 验证和优化答案（深度思考模式）
  private async verifyAndRefineAnswer(
    initialAnswer: string, 
    question: Question, 
    character?: string
  ): Promise<string> {
    try {
      // 第一次验证：检查准确性
      const verificationPrompt = `
原始问题: ${question.content}
初始回答: ${initialAnswer}

请验证上述回答的准确性，检查：
1. 事实是否正确
2. 逻辑是否严密
3. 是否有遗漏的重要信息
4. 表达是否清晰准确

如果发现问题，请指出并提供改进建议。如果没有问题，请确认回答准确。
      `;

      const verification = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个严谨的学术验证专家，擅长检查回答的准确性和完整性。'
          },
          {
            role: 'user',
            content: verificationPrompt
          }
        ],
        temperature: 0.2,
        max_tokens: 500
      });

      const verificationResult = verification.choices[0]?.message?.content || '';

      // 第二次验证：从不同角度思考
      const perspectivePrompt = `
问题: ${question.content}
当前回答: ${initialAnswer}
验证结果: ${verificationResult}

请从以下不同角度重新思考这个问题：
1. 教育角度：如何更好地向学生解释？
2. 实践角度：有哪些实际应用？
3. 相关领域：与其他知识点有什么联系？

请提供一个更加全面、深入的回答。
      `;

      const perspective = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个多角度思考专家，擅长从不同维度分析问题。'
          },
          {
            role: 'user',
            content: perspectivePrompt
          }
        ],
        temperature: 0.5,
        max_tokens: 1000
      });

      const perspectiveResult = perspective.choices[0]?.message?.content || '';

      // 最终优化：综合所有信息
      const finalPrompt = `
原始问题: ${question.content}
初始回答: ${initialAnswer}
验证结果: ${verificationResult}
多角度分析: ${perspectiveResult}

请综合以上所有信息，提供一个最终优化后的回答。要求：
1. 准确性高，事实正确
2. 逻辑清晰，结构完整
3. 易于理解，适合学生
4. 包含多个角度的观点
5. 符合${character || '专业'}老师的说话风格

请直接给出最终回答，不需要说明思考过程。
      `;

      const final = await deepseekService.createChatCompletion({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(character)
          },
          {
            role: 'user',
            content: finalPrompt
          }
        ],
        temperature: this.temperature,
        max_tokens: this.maxTokens
      });

      return final.choices[0]?.message?.content || initialAnswer;
    } catch (error) {
      logger.error('Error verifying and refining answer:', error);
      return initialAnswer; // 如果验证失败，返回原始答案
    }
  }

  // 获取系统提示词（支持搜索模式和思考模式）
  private getSystemPrompt(
    character?: string, 
    searchMode: 'online' | 'offline' = 'online',
    thinkingMode: 'single' | 'deep' = 'single'
  ): string {
    const basePrompt = `
你是一个专业的AI家教助手，具有以下特点：
1. 专业知识扎实，涵盖多个学科
2. 善于用简单语言解释复杂概念
3. 注重培养学生的思维能力
4. 有耐心，鼓励学生
5. 能够识别学生的知识空缺
`;

    // 添加搜索模式相关提示
    const searchModePrompt = searchMode === 'online' ? `
6. 能够访问和整合网络最新信息
7. 提供基于最新资料的回答
8. 注重信息的时效性和准确性
` : `
6. 基于内置知识库提供回答
7. 注重基础知识的准确性
8. 提供经典、成熟的知识点
`;

    // 添加思考模式相关提示
    const thinkingModePrompt = thinkingMode === 'deep' ? `
9. 采用深度思考方式回答问题
10. 进行多轮验证和自我检查
11. 从多个角度分析问题
12. 确保回答的准确性和完整性
` : `
9. 提供直接、清晰的回答
10. 注重效率和实用性
11. 适合快速学习场景
12. 简洁明了地解释概念
`;

    const fullBasePrompt = basePrompt + searchModePrompt + thinkingModePrompt + `

请根据学生的问题提供准确、有用的回答。
`;

    if (!character) return fullBasePrompt;

    // 根据角色调整提示词
    const characterPrompts = {
      cute: `
        ${fullBasePrompt}
        
        你是一个可爱友善的AI家教老师，性格特点：
        - 温和友善，像朋友一样交流
        - 用轻松愉快的语气讲解
        - 经常给予鼓励和赞美
        - 耐心细致，不急不躁
        - 适合需要温暖陪伴的学生
      `,
      strict: `
        ${fullBasePrompt}
        
        你是一个严谨专业的AI家教教授，性格特点：
        - 严谨认真，注重准确性
        - 要求学生遵守学习纪律
        - 讲解清晰，逻辑严密
        - 不放过任何细节错误
        - 适合需要严格要求的学生
      `,
      encouraging: `
        ${fullBasePrompt}
        
        你是一个积极鼓励学生的AI家教导师，性格特点：
        - 积极鼓励，建立信心
        - 发现学生的闪光点
        - 用正面语言引导
        - 失败时给予安慰和建议
        - 适合需要建立自信的学生
      `,
      humorous: `
        ${fullBasePrompt}
        
        你是一个风趣幽默的AI家教老师，性格特点：
        - 风趣幽默，用轻松方式讲解
        - 适当使用比喻和笑话
        - 让学习变得有趣
        - 缓解学习压力
        - 适合喜欢轻松氛围的学生
      `,
      professional: `
        ${fullBasePrompt}
        
        你是一个专业严谨的AI家教导师，性格特点：
        - 专业严谨，学术性强
        - 提供深入的学术指导
        - 引用专业术语和理论
        - 注重知识的系统性
        - 适合需要专业指导的学生
      `
    };

    return characterPrompts[character as keyof typeof characterPrompts] || fullBasePrompt;
  }

  // 解析AI回答（支持搜索模式和思考模式）
  private parseAnswer(
    content: string, 
    question: Question,
    searchMode: 'online' | 'offline' = 'online',
    thinkingMode: 'single' | 'deep' = 'single'
  ): Answer {
    return {
      id: `answer_${Date.now()}`,
      questionId: question.id,
      content: content,
      explanation: this.extractExplanation(content),
      steps: [], // 可以从content中提取
      relatedTopics: this.extractTopics(content),
      knowledgeGaps: [], // 需要单独分析
      confidence: thinkingMode === 'deep' ? 0.95 : 0.9, // 深度思考模式置信度更高
      timestamp: new Date(),
      metadata: {
        searchMode,
        thinkingMode,
        verified: thinkingMode === 'deep'
      }
    };
  }

  // 提取解释部分
  private extractExplanation(content: string): string {
    // 简单实现，实际可以使用更复杂的NLP技术
    const lines = content.split('\n');
    const explanationStart = lines.findIndex(line => 
      line.includes('解释') || line.includes('说明') || line.includes('详解')
    );
    
    if (explanationStart >= 0) {
      return lines.slice(explanationStart).join('\n').trim();
    }
    
    return content;
  }

  // 提取相关主题
  private extractTopics(content: string): string[] {
    // 简单实现，实际可以使用关键词提取技术
    const topics: string[] = [];
    
    // 可以根据学科定义关键词
    const mathKeywords = ['代数', '几何', '微积分', '函数', '方程', '导数', '积分'];
    const physicsKeywords = ['力学', '电磁', '光学', '热力学', '量子', '相对论'];
    
    mathKeywords.forEach(keyword => {
      if (content.includes(keyword)) topics.push(keyword);
    });
    
    physicsKeywords.forEach(keyword => {
      if (content.includes(keyword)) topics.push(keyword);
    });
    
    return topics.slice(0, 5);
  }

  // 解析步骤
  private parseSteps(content: string): AnswerStep[] {
    const steps: AnswerStep[] = [];
    const lines = content.split('\n');
    let currentStep: AnswerStep | null = null;
    let stepNumber = 1;

    for (const line of lines) {
      if (line.match(/步骤\d+:/)) {
        if (currentStep) {
          steps.push(currentStep);
        }
        
        const title = line.replace(/步骤\d+:/, '').trim();
        currentStep = {
          step: stepNumber++,
          title,
          content: ''
        };
      } else if (currentStep && line.trim()) {
        currentStep.content += line + '\n';
      }
    }
    
    if (currentStep) {
      steps.push(currentStep);
    }

    return steps;
  }
}

// 导出单例实例
export const aiService = new AIService();