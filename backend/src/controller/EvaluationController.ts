import { Router, Request, Response } from 'express';
import { EvaluationService } from '../service/EvaluationService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new EvaluationService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 获取商品评价列表
router.get('/list', async (req: Request, res: Response) => {
  try {
    const productId = Number(req.query.productId);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    if (!productId) {
      res.json(fail('缺少 productId 参数'));
      return;
    }
    const data = await svc.list(productId, page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 获取商品评分汇总
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const productId = Number(req.query.productId);
    if (!productId) {
      res.json(fail('缺少 productId 参数'));
      return;
    }
    const data = await svc.summary(productId);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 获取用户评价列表
router.get('/my', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.myList(userId, page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 创建评价
router.post('/create', async (req: Request, res: Response) => {
  try {
    const { orderId, productId, userId, rating, content, images } = req.body;
    const data = await svc.create({ orderId, productId, userId, rating, content, images });
    res.json(ok(data, '评价成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 追评
router.put('/follow-up/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { userId, text } = req.body;
    const data = await svc.followUp(id, userId, text);
    res.json(ok(data, '追评成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 商家回复（鉴权）
router.put('/reply/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { reply } = req.body;
    const data = await svc.merchantReply(id, reply);
    res.json(ok(data, '回复成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 隐藏评价（鉴权）
router.put('/hide/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = await svc.hide(id);
    res.json(ok(data, '隐藏成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 获取所有评价（管理后台，鉴权）
router.get('/admin-list', authMiddleware, async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    const data = await svc.adminList(page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
