import { useState, useEffect, useCallback } from 'react';
import request from '../utils/request';
import ProductCard from '../components/ProductCard';

interface Favorite {
  id: number;
  product_id: number;
  product: {
    id: number;
    name: string;
    description: string;
    main_image: string;
    category_id: number;
    status: number;
    inheritor_info: string;
  } | null;
}

export default function Favorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const userId = 1; // 模拟用户ID

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/favorite/list', {
        params: { userId, page: 1, pageSize: 50 },
      });
      setFavorites(res.data.list || []);
    } catch (e) {
      console.error('加载收藏失败', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>加载中...</p>
      </div>
    );
  }

  const validProducts = favorites.filter((f) => f.product).map((f) => f.product!);

  return (
    <div className="page-favorites">
      <h1>❤️ 我的收藏</h1>
      {validProducts.length === 0 ? (
        <div className="empty-container">
          <p className="empty-icon">💝</p>
          <p>还没有收藏任何商品</p>
          <p className="empty-hint">去商品列表逛逛，发现非遗之美</p>
        </div>
      ) : (
        <>
          <p className="result-count">共收藏 {validProducts.length} 件非遗好物</p>
          <div className="product-grid">
            {validProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
