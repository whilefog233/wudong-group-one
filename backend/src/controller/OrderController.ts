import { Router, Request, Response } from 'express';
import { OrderService } from '../service/OrderService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new OrderService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 从购物车创建订单
router.post('/create', async (req: Request, res: Response) => {
  try {
    const { userId, shippingAddress } = req.body;
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.create(userId, shippingAddress);
    res.json(ok(data, '下单成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 立即购买
router.post('/direct-buy', async (req: Request, res: Response) => {
  try {
    const { userId, productId, skuId, quantity, shippingAddress } = req.body;
    if (!userId || !productId || !skuId) {
      res.json(fail('参数不完整'));
      return;
    }
    const data = await svc.directBuy(userId, productId, skuId, quantity || 1, shippingAddress);
    res.json(ok(data, '下单成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 用户订单列表
router.get('/list', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    const status = req.query.status ? Number(req.query.status) : undefined;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.userList(userId, status, page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理员订单列表（鉴权）
router.get('/admin-list', authMiddleware, async (req: Request, res: Response) => {
  try {
    const status = req.query.status ? Number(req.query.status) : undefined;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    const data = await svc.adminList(status, page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 订单详情
router.get('/detail/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = await svc.detail(id);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 发货（鉴权）
router.put('/ship/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { logisticsNo, logisticsCompany } = req.body;
    const data = await svc.ship(id, logisticsNo, logisticsCompany);
    res.json(ok(data, '发货成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 确认收货
router.put('/confirm/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { userId } = req.body;
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.confirm(id, userId);
    res.json(ok(data, '确认收货成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 申请退款
router.put('/refund/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { userId } = req.body;
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.requestRefund(id, userId);
    res.json(ok(data, '退款申请已提交'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理员审核退款（鉴权）
router.put('/approve-refund/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = await svc.approveRefund(id);
    res.json(ok(data, '退款审核通过'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
