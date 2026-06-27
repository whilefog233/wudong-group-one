import { Router, Request, Response } from 'express';
import { ProductImageService } from '../service/ProductImageService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new ProductImageService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 公开接口
router.get('/list', async (req: Request, res: Response) => {
  try {
    const productId = req.query.productId ? Number(req.query.productId) : 0;
    const data = await svc.list(productId);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理接口（需登录）
router.post('/create', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = await svc.create(req.body);
    res.json(ok(data, '创建成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

router.delete('/delete/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    await svc.softDelete(Number(req.params.id));
    res.json(ok(null, '删除成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
