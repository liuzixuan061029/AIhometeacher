import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// 上传图片
router.post('/image', asyncHandler(async (req: any, res: any) => {
  // TODO: 实现图片上传逻辑
  res.json({
    success: true,
    data: {
      url: 'https://example.com/uploaded-image.jpg',
      filename: 'image.jpg',
      size: 1024000,
      mimeType: 'image/jpeg'
    }
  });
}));

// 上传文档
router.post('/document', asyncHandler(async (req: any, res: any) => {
  // TODO: 实现文档上传逻辑
  res.json({
    success: true,
    data: {
      url: 'https://example.com/uploaded-document.pdf',
      filename: 'document.pdf',
      size: 2048000,
      mimeType: 'application/pdf'
    }
  });
}));

// 上传音频
router.post('/audio', asyncHandler(async (req: any, res: any) => {
  // TODO: 实现音频上传逻辑
  res.json({
    success: true,
    data: {
      url: 'https://example.com/uploaded-audio.mp3',
      filename: 'audio.mp3',
      size: 3072000,
      mimeType: 'audio/mpeg'
    }
  });
}));

export default router;