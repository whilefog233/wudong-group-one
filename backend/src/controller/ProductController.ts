import { Router, Request, Response } from 'express';
import { ProductService } from '../service/ProductService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new ProductService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 公开接口
router.get('/list', async (req: Request, res: Response) => {
  try {
    const { page, pageSize, categoryId, keyword, status } = req.query;
    // 商家角色只看到自己的商品
    const authReq = req as any;
    const merchantId = (authReq.adminRole === 'merchant') ? authReq.adminId : undefined;
    const data = await svc.list({
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 20,
      categoryId: categoryId ? Number(categoryId) : undefined,
      keyword: keyword as string,
      status: status !== undefined ? Number(status) : undefined,
      merchantId,
    });
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

router.get('/detail/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId ? Number(req.query.userId) : undefined;
    const data = await svc.detail(Number(req.params.id), userId);
    if (!data) return res.json(fail('商品不存在', 404));
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理接口（需登录）
router.post('/create', authMiddleware, async (req: Request, res: Response) => {
  try {
    const body = { ...req.body };
    // 商家自动绑定 merchant_id
    if ((req as any).adminRole === 'merchant') {
      body.merchant_id = (req as any).adminId;
    }
    const data = await svc.create(body);
    res.json(ok(data, '创建成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

router.put('/update/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = await svc.update(Number(req.params.id), req.body);
    if (!data) return res.json(fail('商品不存在', 404));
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

// 额外功能：商品上下架切换
router.put('/toggle-status/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = await svc.toggleStatus(Number(req.params.id));
    res.json(ok(data, data.status === 1 ? '已上架' : '已下架'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 额外功能：库存预警（需登录）
router.get('/low-stock', authMiddleware, async (req: Request, res: Response) => {
  try {
    const data = await svc.lowStock();
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
