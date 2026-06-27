import { AppDataSource } from '../config/database';
import { Order } from '../entity/Order';
import { OrderItem } from '../entity/OrderItem';
import { Cart } from '../entity/Cart';
import { Product } from '../entity/Product';
import { ProductSku } from '../entity/ProductSku';

const repo = () => AppDataSource.getRepository(Order);
const itemRepo = () => AppDataSource.getRepository(OrderItem);
const cartRepo = () => AppDataSource.getRepository(Cart);
const prodRepo = () => AppDataSource.getRepository(Product);
const skuRepo = () => AppDataSource.getRepository(ProductSku);

function generateOrderNo(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `WD${date}${random}`;
}

const STATUS_NAMES: Record<number, string> = {
  1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成', 5: '已取消', 6: '退款中', 7: '已退款',
};

export class OrderService {
  // 从购物车创建订单
  async create(userId: number, shippingAddress: any) {
    // R6-04: 验证收货地址
    if (!shippingAddress || !shippingAddress.name || !shippingAddress.phone ||
        !shippingAddress.province || !shippingAddress.city || !shippingAddress.district || !shippingAddress.detail) {
      throw new Error('请填写完整的收货地址（姓名、电话、省市区、详细地址）');
    }

    // 获取购物车选中项
    const cartItems = await cartRepo().find({
      where: { user_id: userId, selected: 1, is_deleted: 0 },
    });

    if (cartItems.length === 0) {
      throw new Error('请选择要结算的商品');
    }

    // 验证商品有效性和库存
    const orderItems: any[] = [];
    let totalAmount = 0;

    for (const ci of cartItems) {
      const product = await prodRepo().findOne({ where: { id: ci.product_id, is_deleted: 0 } });
      if (!product || product.status === 0) {
        throw new Error(`商品"${product?.name || '未知'}"已下架，请重新选择`);
      }

      const sku = await skuRepo().findOne({ where: { id: ci.sku_id, is_deleted: 0 } });
      if (!sku) {
        throw new Error(`商品规格不存在，请重新选择`);
      }
      if (sku.stock < ci.quantity) {
        throw new Error(`"${product.name} - ${sku.sku_name}"库存不足，仅剩 ${sku.stock} 件`);
      }

      const lineTotal = Number(sku.price) * ci.quantity;
      totalAmount += lineTotal;

      orderItems.push({
        product_id: ci.product_id,
        sku_id: ci.sku_id,
        sku_name: sku.sku_name,
        price: sku.price,
        quantity: ci.quantity,
        product_image: product.main_image || '',
      });
    }

    // 创建订单
    const order = repo().create({
      order_no: generateOrderNo(),
      user_id: userId,
      total_amount: Math.round(totalAmount * 100) / 100,
      status: 2, // 跳过待付款，直接待发货（MVP简化）
      shipping_address: shippingAddress,
    } as any);
    const savedOrder = await repo().save(order) as unknown as Order;

    // 创建订单明细
    for (const oi of orderItems) {
      const item = itemRepo().create({
        order_id: savedOrder.id,
        ...oi,
      } as any);
      await itemRepo().save(item);

      // 减库存 + 增加销量
      await skuRepo().update(oi.sku_id, { stock: () => `stock - ${oi.quantity}` } as any);
      await prodRepo().update(oi.product_id, { sales: () => `sales + ${oi.quantity}` } as any);
    }

    // 清空购物车已选商品
    for (const ci of cartItems) {
      await cartRepo().update(ci.id, { is_deleted: 1 } as any);
    }

    return this.detail(savedOrder.id);
  }

  // 立即购买
  async directBuy(userId: number, productId: number, skuId: number, quantity: number, shippingAddress: any) {
    // R6-04: 验证收货地址
    if (!shippingAddress || !shippingAddress.name || !shippingAddress.phone ||
        !shippingAddress.province || !shippingAddress.city || !shippingAddress.district || !shippingAddress.detail) {
      throw new Error('请填写完整的收货地址（姓名、电话、省市区、详细地址）');
    }

    const product = await prodRepo().findOne({ where: { id: productId, is_deleted: 0 } });
    if (!product || product.status === 0) {
      throw new Error('商品已下架');
    }

    const sku = await skuRepo().findOne({ where: { id: skuId, is_deleted: 0 } });
    if (!sku) {
      throw new Error('规格不存在');
    }
    if (sku.stock < quantity) {
      throw new Error(`库存不足，当前仅剩 ${sku.stock} 件`);
    }

    const totalAmount = Number(sku.price) * quantity;

    const order = repo().create({
      order_no: generateOrderNo(),
      user_id: userId,
      total_amount: Math.round(totalAmount * 100) / 100,
      status: 2,
      shipping_address: shippingAddress,
    } as any);
    const savedOrder = await repo().save(order) as unknown as Order;

    const item = itemRepo().create({
      order_id: savedOrder.id,
      product_id: productId,
      sku_id: skuId,
      sku_name: sku.sku_name,
      price: sku.price,
      quantity,
      product_image: product.main_image || '',
    } as any);
    await itemRepo().save(item);

    // 减库存 + 增加销量
    await skuRepo().update(skuId, { stock: () => `stock - ${quantity}` } as any);
    await prodRepo().update(productId, { sales: () => `sales + ${quantity}` } as any);

    return this.detail(savedOrder.id);
  }

  // 用户订单列表
  async userList(userId: number, status?: number, page = 1, pageSize = 20) {
    const where: any = { user_id: userId, is_deleted: 0 };
    if (status) where.status = status;

    const [list, total] = await repo().findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 自动确认收货检查 (R6-05)
    const enriched = await Promise.all(
      list.map(async (order) => {
        const items = await itemRepo().find({ where: { order_id: order.id, is_deleted: 0 } });
        let updatedOrder = { ...order, status_name: STATUS_NAMES[order.status] || '未知' };

        // R6-05: 48h 自动确认
        if (order.status === 3 && order.ship_time) {
          const hoursSinceShip = (Date.now() - new Date(order.ship_time).getTime()) / (1000 * 60 * 60);
          if (hoursSinceShip >= 48) {
            await repo().update(order.id, {
              status: 4,
              complete_time: new Date(),
            } as any);
            updatedOrder.status = 4;
            updatedOrder.status_name = '已完成';
          }
        }

        return { ...updatedOrder, items };
      })
    );

    return { total, page, pageSize, list: enriched };
  }

  // 管理员订单列表
  async adminList(status?: number, page = 1, pageSize = 20) {
    const where: any = { is_deleted: 0 };
    if (status) where.status = status;

    const [list, total] = await repo().findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    const enriched = await Promise.all(
      list.map(async (order) => {
        const items = await itemRepo().find({ where: { order_id: order.id, is_deleted: 0 } });
        return { ...order, status_name: STATUS_NAMES[order.status] || '未知', items };
      })
    );

    return { total, page, pageSize, list: enriched };
  }

  // 订单详情
  async detail(id: number) {
    const order = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!order) {
      throw new Error('订单不存在');
    }

    const items = await itemRepo().find({ where: { order_id: order.id, is_deleted: 0 } });

    // R6-05: 48h 自动确认
    let updatedOrder = { ...order, status_name: STATUS_NAMES[order.status] || '未知' };
    if (order.status === 3 && order.ship_time) {
      const hoursSinceShip = (Date.now() - new Date(order.ship_time).getTime()) / (1000 * 60 * 60);
      if (hoursSinceShip >= 48) {
        await repo().update(order.id, { status: 4, complete_time: new Date() } as any);
        updatedOrder.status = 4;
        updatedOrder.status_name = '已完成';
      }
    }

    return { ...updatedOrder, items };
  }

  // 发货
  async ship(id: number, logisticsNo: string, logisticsCompany: string) {
    const order = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!order) {
      throw new Error('订单不存在');
    }
    if (order.status !== 2) {
      throw new Error('仅可对待发货状态的订单发货');
    }
    await repo().update(id, {
      status: 3,
      logistics_no: logisticsNo,
      logistics_company: logisticsCompany,
      ship_time: new Date(),
    } as any);
    return this.detail(id);
  }

  // 确认收货
  async confirm(id: number, userId: number) {
    const order = await repo().findOne({ where: { id, user_id: userId, is_deleted: 0 } });
    if (!order) {
      throw new Error('订单不存在');
    }
    if (order.status !== 3) {
      throw new Error('订单状态不正确');
    }
    await repo().update(id, {
      status: 4,
      complete_time: new Date(),
    } as any);
    return this.detail(id);
  }

  // 申请退款
  async requestRefund(id: number, userId: number) {
    const order = await repo().findOne({ where: { id, user_id: userId, is_deleted: 0 } });
    if (!order) {
      throw new Error('订单不存在');
    }

    // R6-07: 未发货全额退，已发货需审核
    if (order.status === 2) {
      // 未发货，直接退款
      await repo().update(id, { status: 7 } as any);
      // 恢复库存
      const items = await itemRepo().find({ where: { order_id: order.id, is_deleted: 0 } });
      for (const item of items) {
        await skuRepo().update(item.sku_id, { stock: () => `stock + ${item.quantity}` } as any);
        await prodRepo().update(item.product_id, { sales: () => `GREATEST(sales - ${item.quantity}, 0)` } as any);
      }
      return this.detail(id);
    } else if (order.status === 3 || order.status === 4) {
      // 已发货，需要审核
      await repo().update(id, { status: 6 } as any);
      return this.detail(id);
    } else {
      throw new Error('当前订单状态不支持退款');
    }
  }

  // 管理员审核退款
  async approveRefund(id: number) {
    const order = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!order) {
      throw new Error('订单不存在');
    }
    if (order.status !== 6) {
      throw new Error('订单不在退款审核状态');
    }
    await repo().update(id, { status: 7 } as any);
    // 恢复库存
    const items = await itemRepo().find({ where: { order_id: order.id, is_deleted: 0 } });
    for (const item of items) {
      await skuRepo().update(item.sku_id, { stock: () => `stock + ${item.quantity}` } as any);
    }
    return this.detail(id);
  }
}
