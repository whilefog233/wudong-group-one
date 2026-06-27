import { Router, Request, Response } from 'express';
import { StatisticsService } from '../service/StatisticsService';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const svc = new StatisticsService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 所有统计接口均需鉴权
router.use(authMiddleware);

// 数据看板概览
router.get('/overview', async (req: Request, res: Response) => {
  try {
    const data = await svc.overview();
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 热销商品
router.get('/hot-products', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const data = await svc.hotProducts(limit);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 订单趋势
router.get('/order-trend', async (req: Request, res: Response) => {
  try {
    const days = Number(req.query.days) || 7;
    const data = await svc.orderTrend(days);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 最近订单
router.get('/recent-orders', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const data = await svc.recentOrders(limit);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
