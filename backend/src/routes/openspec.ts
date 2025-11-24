import express from 'express';
import { rateLimiter } from '../middleware/rateLimiter';
import { validateRequest } from '../middleware/validation';
import openspecController from '../controllers/openspecController';

const router = express.Router();

// 处理OpenSpec命令
router.post('/command',
  rateLimiter({ windowMs: 60000, max: 30 }), // 每分钟30次请求
  validateRequest({
    body: {
      command: { type: 'string', required: true, minLength: 1 },
      args: { type: 'array', required: true }
    }
  }),
  openspecController.handleCommand
);

// 获取提案列表
router.get('/proposals',
  rateLimiter({ windowMs: 60000, max: 60 }), // 每分钟60次请求
  openspecController.getProposals
);

// 创建新提案
router.post('/proposal',
  rateLimiter({ windowMs: 60000, max: 10 }), // 每分钟10次请求
  validateRequest({
    body: {
      title: { type: 'string', required: true, minLength: 1, maxLength: 200 },
      description: { type: 'string', required: true, minLength: 1, maxLength: 2000 }
    }
  }),
  openspecController.createProposal
);

// 应用提案
router.post('/apply',
  rateLimiter({ windowMs: 60000, max: 5 }), // 每分钟5次请求
  validateRequest({
    body: {
      proposalId: { type: 'string', required: true, minLength: 1 }
    }
  }),
  openspecController.applyProposal
);

// 归档提案
router.post('/archive',
  rateLimiter({ windowMs: 60000, max: 5 }), // 每分钟5次请求
  validateRequest({
    body: {
      proposalId: { type: 'string', required: true, minLength: 1 }
    }
  }),
  openspecController.archiveProposal
);

export default router;