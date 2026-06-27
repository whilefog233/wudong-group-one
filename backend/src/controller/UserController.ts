import { Router, Request, Response } from 'express';
import { UserService } from '../service/UserService';

const router = Router();
const svc = new UserService();

function ok(data: any, msg = 'success') {
  return { code: 200, message: msg, data };
}
function fail(message: string, code = 400) {
  return { code, message, data: null };
}

// 手机号注册
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { phone, password, nickname } = req.body;
    if (!phone || !password) {
      res.json(fail('手机号和密码不能为空'));
      return;
    }
    const data = await svc.register(phone, password, nickname);
    res.json(ok(data, '注册成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 手机号+密码登录
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      res.json(fail('手机号和密码不能为空'));
      return;
    }
    const data = await svc.login(phone, password);
    res.json(ok(data, '登录成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 微信登录（openid 绑定）
router.post('/wx-login', async (req: Request, res: Response) => {
  try {
    const { code, nickname, avatar } = req.body;
    // MVP: 用 code 作为 openid 简化处理（生产环境需调用微信 code2Session）
    const openid = code || `wx_demo_${Date.now()}`;
    const data = await svc.wxLogin(openid, nickname, avatar);
    res.json(ok(data, '登录成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 获取用户信息
router.get('/profile', async (req: Request, res: Response) => {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      res.json(fail('缺少 userId'));
      return;
    }
    const data = await svc.getProfile(userId);
    res.json(ok(data));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

// 刷新 Token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.json(fail('缺少 refreshToken'));
      return;
    }
    const data = await svc.refreshToken(refreshToken);
    res.json(ok(data, 'Token 已刷新'));
  } catch (e: any) {
    res.json(fail(e.message, 401));
  }
});

// 更新用户信息
router.put('/profile', async (req: Request, res: Response) => {
  try {
    const { userId, nickname, avatar } = req.body;
    if (!userId) {
      res.json(fail('缺少 userId'));
      return;
    }
    const data = await svc.updateProfile(userId, { nickname, avatar });
    res.json(ok(data, '更新成功'));
  } catch (e: any) {
    res.json(fail(e.message, 500));
  }
});

export default router;
