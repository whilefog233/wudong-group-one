import { AppDataSource } from '../config/database';
import { MerchantApplication } from '../entity/MerchantApplication';
import { User } from '../entity/User';
import { AdminUserService } from './AdminUserService';

const repo = () => AppDataSource.getRepository(MerchantApplication);
const userRepo = () => AppDataSource.getRepository(User);
const adminSvc = new AdminUserService();

export class MerchantService {
  // 提交入驻申请
  async apply(data: {
    userId: number;
    shopName: string;
    module: string;
    businessType: string;
    description?: string;
    contactName: string;
    contactPhone: string;
    materials?: string;
  }) {
    // 检查是否已有待审核/已通过的申请
    const existing = await repo().findOne({
      where: { user_id: data.userId, status: 0 },
    });
    if (existing) {
      throw new Error('您已有待审核的申请，请耐心等待');
    }

    const app: any = repo().create({
      user_id: data.userId,
      shop_name: data.shopName,
      module: data.module,
      business_type: data.businessType,
      description: data.description || '',
      contact_name: data.contactName,
      contact_phone: data.contactPhone,
      materials: data.materials || '',
      status: 0,
    } as any);
    return repo().save(app) as any;
  }

  // 用户查看自己的申请
  async myApplication(userId: number) {
    return repo().find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });
  }

  // 管理员：申请列表
  async list(status?: number, page = 1, pageSize = 20) {
    const where: any = {};
    if (status !== undefined && status !== null) where.status = status;

    const [list, total] = await repo().findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // join 用户信息
    const enriched = await Promise.all(
      list.map(async (a) => {
        const user = await userRepo().findOne({ where: { id: a.user_id } });
        return {
          ...a,
          user_phone: user?.phone || '',
          user_nickname: user?.nickname || '',
        };
      })
    );

    return { total, page, pageSize, list: enriched };
  }

  // 管理员：审核通过（同时创建商家账号）
  async approve(id: number, adminId: number) {
    const app = await repo().findOne({ where: { id } });
    if (!app) throw new Error('申请不存在');
    if (app.status !== 0) throw new Error('该申请已处理');

    await repo().update(id, {
      status: 1,
      reviewed_by: adminId,
      reviewed_at: new Date(),
      review_comment: '审核通过，商家账号已创建',
    } as any);

    // 自动创建商家管理员账号
    try {
      await adminSvc.createMerchant(app.shop_name, app.module, app.contact_phone);
    } catch (e) { /* 账号已存在则忽略 */ }

    return repo().findOne({ where: { id } });
  }

  // 管理员：驳回
  async reject(id: number, adminId: number, reason: string) {
    const app = await repo().findOne({ where: { id } });
    if (!app) throw new Error('申请不存在');
    if (app.status !== 0) throw new Error('该申请已处理');
    if (!reason) throw new Error('请填写驳回原因');

    await repo().update(id, {
      status: 2,
      reviewed_by: adminId,
      reviewed_at: new Date(),
      review_comment: reason,
    } as any);

    return repo().findOne({ where: { id } });
  }
}
