import { AppDataSource } from '../config/database';
import { Cart } from '../entity/Cart';
import { Product } from '../entity/Product';
import { ProductSku } from '../entity/ProductSku';

const repo = () => AppDataSource.getRepository(Cart);
const prodRepo = () => AppDataSource.getRepository(Product);
const skuRepo = () => AppDataSource.getRepository(ProductSku);

export class CartService {
  // 获取用户购物车列表（按商家分组）
  async list(userId: number) {
    const items = await repo().find({
      where: { user_id: userId, is_deleted: 0 },
      order: { created_at: 'DESC' },
    });

    // 手动 join 商品和 SKU 信息
    const enriched = await Promise.all(
      items.map(async (item) => {
        const product = await prodRepo().findOne({ where: { id: item.product_id } });
        const sku = await skuRepo().findOne({ where: { id: item.sku_id } });

        let invalid = false;
        let invalidReason = '';
        if (!product || product.is_deleted === 1) {
          invalid = true; invalidReason = '商品已下架或删除';
        } else if (product.status === 0) {
          invalid = true; invalidReason = '商品已下架';
        } else if (!sku || sku.stock < item.quantity) {
          invalid = true; invalidReason = sku && sku.stock === 0 ? '商品已售罄' : '库存不足';
        }

        return {
          ...item,
          product_name: product?.name || '商品已删除',
          product_image: product?.main_image || '',
          product_status: product?.status || 0,
          merchant_id: product?.merchant_id || 0,
          merchant_name: product?.merchant_id ? ('手工坊' + product.merchant_id) : '非遗商品',
          sku_name: sku?.sku_name || '',
          sku_price: sku?.price || 0,
          sku_stock: sku?.stock || 0,
          sku_image: sku?.image || '',
          spec_info: sku?.spec_info || null,
          invalid,
          invalid_reason: invalidReason,
        };
      })
    );

    // 按商家分组
    const groups: Record<string, { merchantName: string; items: typeof enriched }> = {};
    for (const item of enriched) {
      const key = `${item.merchant_name}`;
      if (!groups[key]) groups[key] = { merchantName: item.merchant_name, items: [] };
      groups[key].items.push(item);
    }

    return { list: enriched, groups: Object.values(groups) };
  }

  // 批量删除选中商品
  async removeSelected(userId: number) {
    const items = await repo().find({
      where: { user_id: userId, selected: 1, is_deleted: 0 },
    });
    for (const item of items) {
      await repo().update(item.id, { is_deleted: 1 } as any);
    }
    return { removed: items.length };
  }

  // 添加到购物车
  async add(userId: number, productId: number, skuId: number, quantity = 1) {
    // 验证商品在售
    const product = await prodRepo().findOne({ where: { id: productId, is_deleted: 0 } });
    if (!product || product.status === 0) {
      throw new Error('商品已下架');
    }

    // 验证 SKU 库存
    const sku = await skuRepo().findOne({ where: { id: skuId, is_deleted: 0 } });
    if (!sku) {
      throw new Error('规格不存在');
    }
    if (sku.stock < quantity) {
      throw new Error(`库存不足，当前仅剩 ${sku.stock} 件`);
    }

    // 检查是否已存在（同一 SKU 去重累加，含软删除记录）
    const existing = await repo().findOne({
      where: { user_id: userId, sku_id: skuId },
    });

    if (existing) {
      const newQty = existing.is_deleted ? quantity : existing.quantity + quantity;
      if (sku.stock < newQty) {
        throw new Error(`库存不足，当前仅剩 ${sku.stock} 件`);
      }
      await repo().update(existing.id, {
        quantity: newQty,
        selected: 1,
        is_deleted: 0,
      } as any);
      return repo().findOne({ where: { id: existing.id } });
    }

    const entity = repo().create({
      user_id: userId,
      product_id: productId,
      sku_id: skuId,
      quantity,
      selected: 1,
    } as any);
    return repo().save(entity);
  }

  // 更新数量
  async updateQuantity(id: number, quantity: number) {
    const item = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!item) {
      throw new Error('购物车记录不存在');
    }
    if (quantity <= 0) {
      return this.remove(id);
    }
    const sku = await skuRepo().findOne({ where: { id: item.sku_id } });
    if (sku && sku.stock < quantity) {
      throw new Error(`库存不足，当前仅剩 ${sku.stock} 件`);
    }
    await repo().update(id, { quantity } as any);
    return repo().findOne({ where: { id } });
  }

  // 切换选中状态
  async toggleSelect(id: number) {
    const item = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!item) {
      throw new Error('购物车记录不存在');
    }
    const newSelected = item.selected === 1 ? 0 : 1;
    await repo().update(id, { selected: newSelected } as any);
    return { id, selected: newSelected };
  }

  // 全选/取消全选
  async selectAll(userId: number, selected: number) {
    await repo().update(
      { user_id: userId, is_deleted: 0 } as any,
      { selected } as any
    );
    return { success: true };
  }

  // 删除购物车项
  async remove(id: number) {
    const item = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!item) {
      throw new Error('购物车记录不存在');
    }
    await repo().update(id, { is_deleted: 1 } as any);
    return { success: true };
  }

  // 清空购物车（下单后）
  async clear(userId: number) {
    await repo().update(
      { user_id: userId, is_deleted: 0 } as any,
      { is_deleted: 1 } as any
    );
    return { success: true };
  }
}
