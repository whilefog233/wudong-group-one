import { Router, Request, Response } from 'express';
import { CartService } from '../service/CartService';

const router = Router();
const svc = new CartService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 获取购物车列表
router.get('/list', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.list(userId);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 添加到购物车
router.post('/add', async (req: Request, res: Response) => {
  try {
    const { userId, productId, skuId, quantity } = req.body;
    if (!userId || !productId || !skuId) {
      res.json(fail('参数不完整'));
      return;
    }
    const data = await svc.add(userId, productId, skuId, quantity || 1);
    res.json(ok(data, '已加入购物车'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 更新数量
router.put('/update/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { quantity } = req.body;
    const data = await svc.updateQuantity(id, quantity);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 切换选中状态
router.put('/select/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = await svc.toggleSelect(id);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 全选/取消全选
router.put('/select-all', async (req: Request, res: Response) => {
  try {
    const { userId, selected } = req.body;
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.selectAll(userId, selected ? 1 : 0);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 删除购物车项
router.delete('/remove/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const data = await svc.remove(id);
    res.json(ok(data, '已移除'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 批量删除选中商品
router.delete('/remove-selected', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) { res.json(fail('缺少 userId')); return; }
    const data = await svc.removeSelected(userId);
    res.json(ok(data, `已移除 ${data.removed} 件`));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 清空购物车
router.delete('/clear', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      res.json(fail('缺少 userId 参数'));
      return;
    }
    const data = await svc.clear(userId);
    res.json(ok(data, '已清空'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
