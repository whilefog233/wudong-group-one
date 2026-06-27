import { AppDataSource } from '../config/database';
import { ProductSku } from '../entity/ProductSku';

const repo = () => AppDataSource.getRepository(ProductSku);

export class ProductSkuService {
  async list(productId: number) {
    return repo().find({ where: { product_id: productId, is_deleted: 0 } });
  }

  async detail(id: number) {
    return repo().findOne({ where: { id, is_deleted: 0 } });
  }

  async create(data: Partial<ProductSku>) {
    const entity = repo().create(data);
    return repo().save(entity);
  }

  async update(id: number, data: Partial<ProductSku>) {
    await repo().update(id, data);
    return this.detail(id);
  }

  async softDelete(id: number) {
    return repo().update(id, { is_deleted: 1 } as any);
  }
}
