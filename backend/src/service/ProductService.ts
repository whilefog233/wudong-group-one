import { AppDataSource } from '../config/database';
import { Product } from '../entity/Product';
import { ProductSku } from '../entity/ProductSku';
import { ProductImage } from '../entity/ProductImage';
import { Favorite } from '../entity/Favorite';
import { Like } from 'typeorm';

const repo = () => AppDataSource.getRepository(Product);
const skuRepo = () => AppDataSource.getRepository(ProductSku);
const imageRepo = () => AppDataSource.getRepository(ProductImage);
const favRepo = () => AppDataSource.getRepository(Favorite);

export class ProductService {
  async list(params: { page?: number; pageSize?: number; categoryId?: number; keyword?: string; status?: number; merchantId?: number }) {
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const where: any = { is_deleted: 0 };

    if (params.categoryId) where.category_id = params.categoryId;
    if (params.merchantId) where.merchant_id = params.merchantId;
    if (params.status !== undefined && params.status !== null) where.status = params.status;

    const queryOptions: any = { where, order: { created_at: 'DESC' }, skip: (page - 1) * pageSize, take: pageSize };

    if (params.keyword) {
      queryOptions.where = [
        { ...where, name: Like(`%${params.keyword}%`) },
        { ...where, description: Like(`%${params.keyword}%`) },
      ];
    }

    const [list, total] = await repo().findAndCount(queryOptions);
    return { total, page, pageSize, list };
  }

  async detail(id: number, userId?: number) {
    const product = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!product) return null;

    const skus = await skuRepo().find({ where: { product_id: id, is_deleted: 0 } });
    const images = await imageRepo().find({ where: { product_id: id, is_deleted: 0 }, order: { sort_order: 'ASC' } });

    // 判断是否售罄（所有SKU库存为0）
    const totalStock = skus.reduce((sum, sku) => sum + sku.stock, 0);
    const soldOut = totalStock === 0;

    // 判断是否已收藏
    let isFavorited = false;
    if (userId) {
      const fav = await favRepo().findOne({ where: { user_id: userId, product_id: id, is_deleted: 0 } });
      isFavorited = !!fav;
    }

    return { ...product, skus, images, sold_out: soldOut, is_favorited: isFavorited };
  }

  async create(data: Partial<Product>) {
    const entity = repo().create(data as any);
    return repo().save(entity);
  }

  async update(id: number, data: Partial<Product>) {
    await repo().update(id, data as any);
    return this.detail(id);
  }

  async softDelete(id: number) {
    return repo().update(id, { is_deleted: 1 } as any);
  }

  async toggleStatus(id: number) {
    const product = await repo().findOne({ where: { id, is_deleted: 0 } });
    if (!product) throw new Error('商品不存在');
    const newStatus = product.status === 1 ? 0 : 1;
    await repo().update(id, { status: newStatus } as any);
    return { id, status: newStatus };
  }

  // 库存预警：返回按商品聚合后总库存 < 10 的商品
  async lowStock() {
    const products = await repo().find({ where: { status: 1, is_deleted: 0 } });
    const result: any[] = [];
    for (const p of products) {
      const skus = await skuRepo().find({ where: { product_id: p.id, is_deleted: 0 } });
      const totalStock = skus.reduce((sum, s) => sum + s.stock, 0);
      if (totalStock < 10) {
        result.push({ ...p, skus, totalStock });
      }
    }
    return result;
  }
}
