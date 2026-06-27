import { AppDataSource } from '../config/database';
import { AdminUser } from '../entity/AdminUser';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/auth';

const repo = () => AppDataSource.getRepository(AdminUser);

export class AdminUserService {
  async login(username: string, password: string) {
    const admin = await repo().findOne({ where: { username, is_deleted: 0 } });
    if (!admin) throw new Error('账号或密码错误');

    const valid = bcrypt.compareSync(password, admin.password);
    if (!valid) throw new Error('账号或密码错误');

    const token = jwt.sign({ id: admin.id, username: admin.username, role: admin.role }, JWT_SECRET, { expiresIn: '24h' });
    return {
      token,
      admin: { id: admin.id, username: admin.username, nickname: admin.nickname, role: admin.role, shopName: admin.shop_name },
    };
  }

  async checkToken(adminId: number) {
    const admin = await repo().findOne({ where: { id: adminId, is_deleted: 0 } });
    if (!admin) throw new Error('管理员不存在');
    return { id: admin.id, username: admin.username, nickname: admin.nickname, role: admin.role, shopName: admin.shop_name };
  }

  // 创建商家账号
  async createMerchant(shopName: string, module: string, phone: string) {
    const username = `shop_${phone}`;
    const existing = await repo().findOne({ where: { username } });
    if (existing) {
      // 已有账号，更新
      await repo().update(existing.id, { role: 'merchant', shop_name: shopName, shop_module: module } as any);
      return repo().findOne({ where: { id: existing.id } });
    }
    const hashed = bcrypt.hashSync(phone.slice(-6), 10); // 默认密码：手机号后6位
    const entity: any = repo().create({
      username,
      password: hashed,
      nickname: shopName,
      role: 'merchant',
      shop_name: shopName,
      shop_module: module,
    });
    return repo().save(entity);
  }
}
