import { Router, Request, Response } from 'express';
import { FavoriteService } from '../service/FavoriteService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new FavoriteService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 收藏列表（需登录）
router.get('/list', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    if (!userId) return res.json(fail('缺少 userId 参数'));
    const data = await svc.list(userId, page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 添加收藏
router.post('/add', async (req: Request, res: Response) => {
  try {
    const { userId, productId } = req.body;
    if (!userId || !productId) return res.json(fail('缺少必要参数'));
    const data = await svc.add(Number(userId), Number(productId));
    res.json(ok(data, '收藏成功'));
  } catch (e: any) {
    res.json(fail(e.message));
  }
});

// 取消收藏
router.delete('/remove/:productId', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    const productId = Number(req.params.productId);
    if (!userId) return res.json(fail('缺少 userId 参数'));
    await svc.remove(userId, productId);
    res.json(ok(null, '已取消收藏'));
  } catch (e: any) {
    res.json(fail(e.message));
  }
});

export default router;
