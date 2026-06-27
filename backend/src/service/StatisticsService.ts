import { AppDataSource } from '../config/database';
import { Product } from '../entity/Product';
import { ProductSku } from '../entity/ProductSku';
import { Order } from '../entity/Order';
import { OrderItem } from '../entity/OrderItem';

const prodRepo = () => AppDataSource.getRepository(Product);
const skuRepo = () => AppDataSource.getRepository(ProductSku);
const orderRepo = () => AppDataSource.getRepository(Order);
const orderItemRepo = () => AppDataSource.getRepository(OrderItem);

export class StatisticsService {
  // 数据看板概览
  async overview() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [products, allOrders] = await Promise.all([
      prodRepo().count({ where: { is_deleted: 0 } }),
      orderRepo().find({ where: { is_deleted: 0 } }),
    ]);

    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter(o => o.status === 2).length;
    const refundingOrders = allOrders.filter(o => o.status === 6).length;

    // 今日销售额
    const todayOrders = allOrders.filter(o => {
      const createdAt = new Date(o.created_at);
      return createdAt >= todayStart && o.status !== 5 && o.status !== 7;
    });
    const todaySales = todayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);

    // 总销售额
    const totalSales = allOrders
      .filter(o => o.status !== 5 && o.status !== 7)
      .reduce((sum, o) => sum + Number(o.total_amount), 0);

    return {
      totalProducts: products,
      totalOrders,
      pendingOrders,
      refundingOrders,
      todaySales: Math.round(todaySales * 100) / 100,
      totalSales: Math.round(totalSales * 100) / 100,
    };
  }

  // 热销商品 TOP10
  async hotProducts(limit = 10) {
    const products = await prodRepo().find({
      where: { is_deleted: 0 },
      order: { sales: 'DESC' },
      take: limit,
    });
    return products.map(p => ({
      id: p.id,
      name: p.name,
      main_image: p.main_image,
      sales: p.sales,
      status: p.status,
    }));
  }

  // 最近7天订单趋势
  async orderTrend(days = 7) {
    const result: { date: string; count: number; amount: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

      const dayOrders = await orderRepo().find({
        where: { is_deleted: 0 },
      });

      const filtered = dayOrders.filter(o => {
        const t = new Date(o.created_at).getTime();
        return t >= dayStart.getTime() && t < dayEnd.getTime();
      });

      result.push({
        date: d.toISOString().slice(0, 10),
        count: filtered.length,
        amount: Math.round(filtered.reduce((s, o) => s + Number(o.total_amount), 0) * 100) / 100,
      });
    }
    return result;
  }

  // 最近订单
  async recentOrders(limit = 10) {
    const orders = await orderRepo().find({
      where: { is_deleted: 0 },
      order: { created_at: 'DESC' },
      take: limit,
    });

    const enriched = await Promise.all(
      orders.map(async (order) => {
        const items = await orderItemRepo().find({ where: { order_id: order.id, is_deleted: 0 } });
        const itemNames = items.map(i => i.sku_name).join(', ');
        return { ...order, item_names: itemNames, item_count: items.length };
      })
    );

    return enriched;
  }
}
