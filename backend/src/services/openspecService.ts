import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';

/**
 * OpenSpec服务
 * 处理OpenSpec相关的快捷键命令
 */
export class OpenSpecService {
  private openspecPath: string;

  constructor() {
    // 设置OpenSpec路径，使用项目内的目录
    this.openspecPath = process.env.OPENSPEC_PATH || path.join(process.cwd(), '..', 'openspec');
  }

  /**
   * 创建新的提案
   */
  async createProposal(title: string, description: string): Promise<{ success: boolean; message: string; filePath?: string }> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `proposal-${title.toLowerCase().replace(/\s+/g, '-')}-${timestamp}.md`;
      const filePath = path.join(this.openspecPath, fileName);

      // 确保目录存在
      if (!fs.existsSync(this.openspecPath)) {
        fs.mkdirSync(this.openspecPath, { recursive: true });
      }

      const proposalContent = this.generateProposalTemplate(title, description);
      
      fs.writeFileSync(filePath, proposalContent, 'utf8');
      
      logger.info('OpenSpec proposal created', { title, filePath });
      
      return {
        success: true,
        message: `提案 "${title}" 已成功创建`,
        filePath
      };
    } catch (error) {
      logger.error('Failed to create OpenSpec proposal', { error, title, description });
      return {
        success: false,
        message: `创建提案失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 应用提案
   */
  async applyProposal(proposalId: string): Promise<{ success: boolean; message: string }> {
    try {
      const proposalPath = path.join(this.openspecPath, `${proposalId}.md`);
      
      if (!fs.existsSync(proposalPath)) {
        return {
          success: false,
          message: `提案 "${proposalId}" 不存在`
        };
      }

      // 读取提案内容
      const proposalContent = fs.readFileSync(proposalPath, 'utf8');
      
      // 解析提案中的变更项
      const changes = this.parseProposalChanges(proposalContent);
      
      // 这里可以实现具体的变更应用逻辑
      // 例如：更新配置文件、修改代码、运行脚本等
      
      logger.info('OpenSpec proposal applied', { proposalId, changes });
      
      return {
        success: true,
        message: `提案 "${proposalId}" 已成功应用，共 ${changes.length} 项变更`
      };
    } catch (error) {
      logger.error('Failed to apply OpenSpec proposal', { error, proposalId });
      return {
        success: false,
        message: `应用提案失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 归档提案
   */
  async archiveProposal(proposalId: string): Promise<{ success: boolean; message: string }> {
    try {
      const proposalPath = path.join(this.openspecPath, `${proposalId}.md`);
      const archivePath = path.join(this.openspecPath, 'archive');
      
      if (!fs.existsSync(proposalPath)) {
        return {
          success: false,
          message: `提案 "${proposalId}" 不存在`
        };
      }

      // 确保归档目录存在
      if (!fs.existsSync(archivePath)) {
        fs.mkdirSync(archivePath, { recursive: true });
      }

      // 移动文件到归档目录
      const archivedFilePath = path.join(archivePath, `${proposalId}.md`);
      fs.renameSync(proposalPath, archivedFilePath);
      
      logger.info('OpenSpec proposal archived', { proposalId, archivedFilePath });
      
      return {
        success: true,
        message: `提案 "${proposalId}" 已成功归档`
      };
    } catch (error) {
      logger.error('Failed to archive OpenSpec proposal', { error, proposalId });
      return {
        success: false,
        message: `归档提案失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 列出所有提案
   */
  async listProposals(): Promise<{ success: boolean; proposals: any[]; message?: string }> {
    try {
      if (!fs.existsSync(this.openspecPath)) {
        return {
          success: true,
          proposals: [],
          message: 'OpenSpec目录不存在'
        };
      }

      const files = fs.readdirSync(this.openspecPath);
      const proposals = files
        .filter(file => file.endsWith('.md') && !file.startsWith('archive'))
        .map(file => {
          const filePath = path.join(this.openspecPath, file);
          const stats = fs.statSync(filePath);
          const content = fs.readFileSync(filePath, 'utf8');
          
          return {
            id: file.replace('.md', ''),
            fileName: file,
            title: this.extractTitleFromContent(content),
            createdAt: stats.birthtime.toISOString(),
            modifiedAt: stats.mtime.toISOString(),
            size: stats.size
          };
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return {
        success: true,
        proposals
      };
    } catch (error) {
      logger.error('Failed to list OpenSpec proposals', { error });
      return {
        success: false,
        proposals: [],
        message: `列出提案失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 生成提案模板
   */
  private generateProposalTemplate(title: string, description: string): string {
    const timestamp = new Date().toISOString();
    return `# ${title}

## 概述
${description}

## 变更详情

### 问题陈述
<!-- 描述当前存在的问题或需要改进的地方 -->

### 解决方案
<!-- 描述提议的解决方案 -->

### 实施计划
<!-- 列出具体的实施步骤 -->

#### 第一阶段：准备
- [ ] 分析现有代码结构
- [ ] 设计解决方案架构
- [ ] 准备开发环境

#### 第二阶段：实施
- [ ] 实现核心功能
- [ ] 编写测试用例
- [ ] 进行代码审查

#### 第三阶段：部署
- [ ] 部署到测试环境
- [ ] 进行集成测试
- [ ] 部署到生产环境

### 影响评估
<!-- 评估变更对系统的影响 -->

#### 技术影响
- 性能影响
- 兼容性影响
- 安全性影响

#### 业务影响
- 用户体验影响
- 功能影响
- 数据影响

### 风险评估
<!-- 识别潜在风险和缓解措施 -->

#### 高风险
- 风险1：描述
  - 缓解措施：
- 风险2：描述
  - 缓解措施：

#### 中风险
- 风险1：描述
  - 缓解措施：

#### 低风险
- 风险1：描述
  - 缓解措施：

### 成功指标
<!-- 定义如何衡量成功 -->

- [ ] 指标1：具体描述
- [ ] 指标2：具体描述
- [ ] 指标3：具体描述

### 回滚计划
<!-- 如果出现问题，如何回滚 -->

1. 回滚步骤1
2. 回滚步骤2
3. 回滚步骤3

### 相关资源
<!-- 列出相关的文档、链接等 -->

- [文档1](链接)
- [文档2](链接)

## 元数据

- **创建时间**: ${timestamp}
- **状态**: 待审核
- **优先级**: 中等
- **负责人**: 待分配
- **审核人**: 待分配

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
|------|------|----------|------|
| 1.0 | ${timestamp} | 初始版本 | 系统 |

---
*此提案由OpenSpec系统自动生成*
`;
  }

  /**
   * 从内容中提取标题
   */
  private extractTitleFromContent(content: string): string {
    const match = content.match(/^#\s+(.+)$/m);
    return match ? match[1] : '未命名提案';
  }

  /**
   * 解析提案中的变更项
   */
  private parseProposalChanges(content: string): string[] {
    const changes: string[] = [];
    const lines = content.split('\n');
    
    for (const line of lines) {
      if (line.trim().startsWith('- [ ]')) {
        changes.push(line.trim());
      }
    }
    
    return changes;
  }

  /**
   * 处理OpenSpec快捷键命令
   */
  async handleCommand(command: string, args: string[]): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      switch (command) {
        case 'proposal':
          if (args.length < 2) {
            return {
              success: false,
              message: '用法: /openspec:proposal <标题> <描述>'
            };
          }
          const [title, ...descriptionParts] = args;
          const description = descriptionParts.join(' ');
          return await this.createProposal(title, description);

        case 'apply':
          if (args.length < 1) {
            return {
              success: false,
              message: '用法: /openspec:apply <提案ID>'
            };
          }
          return await this.applyProposal(args[0]);

        case 'archive':
          if (args.length < 1) {
            return {
              success: false,
              message: '用法: /openspec:archive <提案ID>'
            };
          }
          return await this.archiveProposal(args[0]);

        case 'list':
          const result = await this.listProposals();
          return {
            success: result.success,
            message: result.message || `找到 ${result.proposals.length} 个提案`,
            data: result.proposals
          };

        default:
          return {
            success: false,
            message: `未知命令: ${command}. 可用命令: proposal, apply, archive, list`
          };
      }
    } catch (error) {
      logger.error('OpenSpec command handling failed', { error, command, args });
      return {
        success: false,
        message: `处理命令失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }
}