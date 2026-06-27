import { AppDataSource } from '../config/database';
import { ProductImage } from '../entity/ProductImage';

const repo = () => AppDataSource.getRepository(ProductImage);

export class ProductImageService {
  async list(productId: number) {
    return repo().find({ where: { product_id: productId, is_deleted: 0 }, order: { sort_order: 'ASC' } });
  }

  async create(data: Partial<ProductImage>) {
    const entity = repo().create(data);
    return repo().save(entity);
  }

  async softDelete(id: number) {
    return repo().update(id, { is_deleted: 1 } as any);
  }
}
