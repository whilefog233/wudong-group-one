import { AppDataSource } from '../config/database';
import { ProductCategory } from '../entity/ProductCategory';

const repo = () => AppDataSource.getRepository(ProductCategory);

export class ProductCategoryService {
  async list() {
    const categories = await repo().find({ where: { is_deleted: 0 }, order: { sort_order: 'ASC' } });
    // 构建树形结构
    const roots = categories.filter(c => !c.parent_id);
    const children = categories.filter(c => c.parent_id);
    const tree = roots.map(root => ({
      ...root,
      children: children.filter(c => c.parent_id === root.id),
    }));
    return tree;
  }

  async detail(id: number) {
    return repo().findOne({ where: { id, is_deleted: 0 } });
  }

  async create(data: Partial<ProductCategory>) {
    const entity = repo().create(data);
    return repo().save(entity);
  }

  async update(id: number, data: Partial<ProductCategory>) {
    await repo().update(id, data);
    return this.detail(id);
  }

  async softDelete(id: number) {
    return repo().update(id, { is_deleted: 1 } as any);
  }
}
