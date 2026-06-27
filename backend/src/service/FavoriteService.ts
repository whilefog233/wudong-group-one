import { AppDataSource } from '../config/database';
import { Favorite } from '../entity/Favorite';
import { Product } from '../entity/Product';

const repo = () => AppDataSource.getRepository(Favorite);
const prodRepo = () => AppDataSource.getRepository(Product);

export class FavoriteService {
  async list(userId: number, page = 1, pageSize = 20) {
    const [list, total] = await repo().findAndCount({
      where: { user_id: userId, is_deleted: 0 },
      order: { created_at: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    // 关联商品信息
    const items = await Promise.all(
      list.map(async (fav) => {
        const product = await prodRepo().findOne({ where: { id: fav.product_id, is_deleted: 0 } });
        return { ...fav, product };
      })
    );

    return { total, page, pageSize, list: items };
  }

  async add(userId: number, productId: number) {
    // 去重校验
    const exist = await repo().findOne({ where: { user_id: userId, product_id: productId, is_deleted: 0 } });
    if (exist) {
      throw new Error('已收藏，请勿重复操作');
    }
    const entity = repo().create({ user_id: userId, product_id: productId });
    return repo().save(entity);
  }

  async remove(userId: number, productId: number) {
    const fav = await repo().findOne({ where: { user_id: userId, product_id: productId, is_deleted: 0 } });
    if (!fav) throw new Error('收藏记录不存在');
    return repo().update(fav.id, { is_deleted: 1 } as any);
  }
}
