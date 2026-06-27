import { AppDataSource } from '../config/database';
import { Evaluation } from '../entity/Evaluation';
import { Product } from '../entity/Product';
import { Order } from '../entity/Order';

const repo = () => AppDataSource.getRepository(Evaluation);
const prodRepo = () => AppDataSource.getRepository(Product);
const orderRepo = () => AppDataSource.getRepository(Order);

export class EvaluationService {
  // 获取商品评价列表（分页）
  async list(productId: number, page = 1, pageSize = 20) {
    const [list, total] = await repo().findAndCount({
      where: { product_id: productId, is_deleted: 0 },
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { total, page, pageSize, list };
  }

  // 获取商品评分汇总
  async summary(productId: number) {
    const evaluations = await repo().find({
      where: { product_id: productId, is_deleted: 0 },
    });
    const total = evaluations.length;
    const avgRating = total > 0
      ? Math.round((evaluations.reduce((sum, e) => sum + e.rating, 0) / total) * 10) / 10
      : 0;
    // 各星级数量
    const ratingCount: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    evaluations.forEach(e => { ratingCount[e.rating] = (ratingCount[e.rating] || 0) + 1; });
    return { avgRating, total, ratingCount };
  }

  // 获取用户评价列表（分页）
  async myList(userId: number, page = 1, pageSize = 20) {
    const [list, total] = await repo().findAndCount({
      where: { user_id: userId, is_deleted: 0 },
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 手动 join 商品名称
    const enriched = await Promise.all(
      list.map(async (e) => {
        const product = await prodRepo().findOne({ where: { id: e.product_id } });
        return { ...e, product_name: product?.name || '商品已删除', product_image: product?.main_image || '' };
      })
    );

    return { total, page, pageSize, list: enriched };
  }

  // 创建评价（需验证订单已完成且15天内）
  async create(data: {
    orderId: number;
    productId: number;
    userId: number;
    rating: number;
    content?: string;
    images?: string[];
  }) {
    if (!data.rating || data.rating < 1 || data.rating > 5) {
      throw new Error('评分须在 1-5 之间');
    }
    if (!data.orderId || !data.productId || !data.userId) {
      throw new Error('参数不完整');
    }

    // R6-06: 验证订单已完成
    const order = await orderRepo().findOne({ where: { id: data.orderId, user_id: data.userId, is_deleted: 0 } });
    if (!order) {
      throw new Error('订单不存在');
    }
    if (order.status !== 4) {
      throw new Error('仅可对已完成的订单进行评价');
    }

    // R6-06: 验证15天内
    const completeTime = order.complete_time || order.updated_at;
    const daysSinceComplete = (Date.now() - new Date(completeTime).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceComplete > 15) {
      throw new Error('已完成订单超过15天，无法评价');
    }

    // 检查是否已评价
    const existing = await repo().findOne({
      where: { order_id: data.orderId, product_id: data.productId, user_id: data.userId, is_deleted: 0 },
    });
    if (existing) {
      throw new Error('该订单商品已评价，请勿重复评价');
    }

    const entity = repo().create({
      order_id: data.orderId,
      product_id: data.productId,
      user_id: data.userId,
      rating: data.rating,
      content: data.content || '',
      images: data.images || [],
    } as any);
    return repo().save(entity);
  }

  // 追评
  async followUp(id: number, userId: number, text: string) {
    const evaluation = await repo().findOne({ where: { id, user_id: userId, is_deleted: 0 } });
    if (!evaluation) {
      throw new Error('评价不存在');
    }
    if (evaluation.follow_up_review) {
      throw new Error('已追评过，不可重复追评');
    }
    await repo().update(id, { follow_up_review: text } as any);
    return this.detail(id);
  }

  // 商家回复
  async merchantReply(id: number, reply: string) {
    const evaluation = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!evaluation) {
      throw new Error('评价不存在');
    }
    if (evaluation.merchant_reply) {
      throw new Error('已回复过，不可重复回复');
    }
    await repo().update(id, { merchant_reply: reply } as any);
    return this.detail(id);
  }

  // 获取单条评价详情
  async detail(id: number) {
    const evaluation = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!evaluation) {
      throw new Error('评价不存在');
    }
    const product = await prodRepo().findOne({ where: { id: evaluation.product_id } });
    return { ...evaluation, product_name: product?.name || '商品已删除' };
  }

  // 隐藏评价（软删除）
  async hide(id: number) {
    const evaluation = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!evaluation) {
      throw new Error('评价不存在');
    }
    await repo().update(id, { is_deleted: 1 } as any);
    return { success: true };
  }

  // 获取所有评价（管理后台用）
  async adminList(page = 1, pageSize = 20) {
    const [list, total] = await repo().findAndCount({
      where: { is_deleted: 0 },
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    const enriched = await Promise.all(
      list.map(async (e) => {
        const product = await prodRepo().findOne({ where: { id: e.product_id } });
        return { ...e, product_name: product?.name || '商品已删除' };
      })
    );
    return { total, page, pageSize, list: enriched };
  }
}
