import { Router, Request, Response } from 'express';
import { AdminUserService } from '../service/AdminUserService';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
const svc = new AdminUserService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.json(fail('请输入账号和密码'));
    const data = await svc.login(username, password);
    res.json(ok(data, '登录成功'));
  } catch (e: any) {
    res.json(fail(e.message, 401));
  }
});

router.get('/check', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const data = await svc.checkToken(req.adminId!);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 401));
  }
});

export default router;
