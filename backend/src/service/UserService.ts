import { AppDataSource } from '../config/database';
import { User } from '../entity/User';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

const repo = () => AppDataSource.getRepository(User);
const JWT_SECRET = 'wudong_user_secret_2024';
const REFRESH_SECRET = 'wudong_refresh_secret_2024';

// 简单的内存锁（生产环境应使用 Redis）
const loginAttempts: Record<string, { count: number; lockedUntil: number }> = {};

function checkLockout(phone: string) {
  const entry = loginAttempts[phone];
  if (entry && entry.lockedUntil > Date.now()) {
    const remaining = Math.ceil((entry.lockedUntil - Date.now()) / 60000);
    throw new Error(`账号已锁定，请 ${remaining} 分钟后再试`);
  }
}

function recordFailed(phone: string) {
  if (!loginAttempts[phone]) loginAttempts[phone] = { count: 0, lockedUntil: 0 };
  loginAttempts[phone].count++;
  if (loginAttempts[phone].count >= 5) {
    loginAttempts[phone].lockedUntil = Date.now() + 30 * 60 * 1000; // 锁定30分钟
    throw new Error('密码错误次数过多，账号已锁定30分钟');
  }
}

function resetAttempts(phone: string) {
  delete loginAttempts[phone];
}

function generateTokens(payload: any) {
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: '30d' });
  return { accessToken, refreshToken };
}

export class UserService {
  // 手机号注册
  async register(phone: string, password: string, nickname?: string) {
    const existing = await repo().findOne({ where: { phone, is_deleted: 0 } });
    if (existing) {
      throw new Error('该手机号已注册');
    }
    const hashed = await bcrypt.hash(password, 10);
    const user: any = repo().create({
      phone,
      password: hashed,
      nickname: nickname || `用户${phone.slice(-4)}`,
      username: phone,
    } as any);
    const saved = await repo().save(user) as any;

    const tokens = generateTokens({ id: saved.id, phone: saved.phone });
    return {
      ...tokens,
      user: { id: saved.id, phone: saved.phone, nickname: saved.nickname, avatar: saved.avatar },
    };
  }

  // 手机号+密码登录
  async login(phone: string, password: string) {
    // 检查锁定
    checkLockout(phone);

    const user = await repo().findOne({ where: { phone, is_deleted: 0 } });
    if (!user) {
      throw new Error('手机号未注册');
    }
    if (!user.password) {
      throw new Error('请先设置密码');
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      recordFailed(phone);
      throw new Error('密码错误');
    }

    // 登录成功，重置尝试次数
    resetAttempts(phone);

    const tokens = generateTokens({ id: user.id, phone: user.phone });
    return {
      ...tokens,
      user: { id: user.id, phone: user.phone, nickname: user.nickname, avatar: user.avatar },
    };
  }

  // 刷新 Token
  async refreshToken(refreshToken: string) {
    try {
      const decoded: any = jwt.verify(refreshToken, REFRESH_SECRET);
      const user = await repo().findOne({ where: { id: decoded.id, is_deleted: 0 } });
      if (!user) throw new Error('用户不存在');
      const tokens = generateTokens({ id: user.id, phone: user.phone });
      return {
        ...tokens,
        user: { id: user.id, phone: user.phone, nickname: user.nickname, avatar: user.avatar },
      };
    } catch {
      throw new Error('refresh token 无效或已过期');
    }
  }

  // 微信登录（MVP 简化版）
  async wxLogin(openid: string, nickname?: string, avatar?: string) {
    let user: User | null = await repo().findOne({ where: { openid, is_deleted: 0 } });
    if (!user) {
      // 新用户自动注册
      const created: any = repo().create({
        openid,
        nickname: nickname || '微信用户',
        avatar: avatar || '',
        phone: '',
      } as any);
      user = await repo().save(created) as any as User;
    } else {
      // 更新昵称头像
      if (nickname || avatar) {
        const updates: any = {};
        if (nickname) updates.nickname = nickname;
        if (avatar) updates.avatar = avatar;
        await repo().update(user.id, updates);
        user = await repo().findOne({ where: { id: user.id } }) || user;
      }
    }

    const tokens = generateTokens({ id: user.id, openid: user.openid });
    return {
      ...tokens,
      user: { id: user.id, phone: user.phone, nickname: user.nickname, avatar: user.avatar, openid: user.openid },
    };
  }

  // 获取用户信息
  async getProfile(userId: number) {
    const user = await repo().findOne({ where: { id: userId, is_deleted: 0 } });
    if (!user) throw new Error('用户不存在');
    return { id: user.id, phone: user.phone, nickname: user.nickname, avatar: user.avatar };
  }

  // 更新用户信息
  async updateProfile(userId: number, data: { nickname?: string; avatar?: string }) {
    const user = await repo().findOne({ where: { id: userId, is_deleted: 0 } });
    if (!user) throw new Error('用户不存在');
    await repo().update(userId, data as any);
    return this.getProfile(userId);
  }
}
