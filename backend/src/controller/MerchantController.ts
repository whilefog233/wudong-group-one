import { Router, Request, Response } from 'express';
import { MerchantService } from '../service/MerchantService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new MerchantService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 用户提交入驻申请
router.post('/apply', async (req: Request, res: Response) => {
  try {
    const { userId, shopName, module, businessType, description, contactName, contactPhone, materials } = req.body;
    if (!userId || !shopName || !module || !businessType || !contactName || !contactPhone) {
      res.json(fail('请填写完整的申请信息'));
      return;
    }
    const data = await svc.apply({ userId, shopName, module, businessType, description, contactName, contactPhone, materials });
    res.json(ok(data, '申请已提交，请等待审核（1-3个工作日）'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 用户查看自己的申请
router.get('/my', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      res.json(fail('缺少 userId'));
      return;
    }
    const data = await svc.myApplication(userId);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理员：申请列表
router.get('/list', authMiddleware, async (req: Request, res: Response) => {
  try {
    const status = req.query.status !== undefined ? Number(req.query.status) : undefined;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 20;
    const data = await svc.list(status, page, pageSize);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理员：审核通过
router.put('/approve/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const adminId = (req as any).adminId;
    const data = await svc.approve(id, adminId);
    res.json(ok(data, '审核通过'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 管理员：驳回
router.put('/reject/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const adminId = (req as any).adminId;
    const { reason } = req.body;
    const data = await svc.reject(id, adminId, reason);
    res.json(ok(data, '已驳回'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
