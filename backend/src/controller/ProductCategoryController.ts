import { Router, Request, Response } from 'express';
import { ProductCategoryService } from '../service/ProductCategoryService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new ProductCategoryService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 公开接口
router.get('/list', async (req: Request, res: Response) => {
  try {
    const data = await svc.list();
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

router.get('/detail/:id', async (req: Request, res: Response) => {
  try {
    const data = await svc.detail(Number(req.params.id));
    if (!data) return res.json(fail('分类不存在', 404));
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

router.put('/update/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = await svc.update(Number(req.params.id), req.body);
    if (!data) return res.json(fail('分类不存在', 404));
    res.json(ok(data, '更新成功'));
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
