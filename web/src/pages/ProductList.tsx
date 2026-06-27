import { useState, useEffect, useCallback } from 'react';
import request from '../utils/request';
import ProductCard from '../components/ProductCard';

interface Product {
  id: number;
  name: string;
  description: string;
  main_image: string;
  category_id: number;
  status: number;
  inheritor_info: string;
}

interface Category {
  id: number;
  name: string;
  icon: string;
  children: Category[];
}

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page: 1, pageSize: 50 };
      if (keyword) params.keyword = keyword;
      if (categoryId) params.categoryId = categoryId;
      const res = await request.get('/api/product/list', { params });
      setProducts(res.data.list || []);
      setTotal(res.data.total || 0);
    } catch (e) {
      console.error('加载商品失败', e);
    } finally {
      setLoading(false);
    }
  }, [keyword, categoryId]);

  const fetchCategories = async () => {
    try {
      const res = await request.get('/api/product-category/list');
      setCategories(res.data || []);
    } catch (e) {
      console.error('加载分类失败', e);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="page-list">
      <div className="hero-banner">
        <h1>匠心传承，衣脉相承</h1>
        <p>用现代设计，续写非遗之美</p>
      </div>

      {/* 搜索与筛选 */}
      <div className="search-bar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="搜索非遗商品..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn">🔍 搜索</button>
        </form>
        <div className="category-filters">
          <button
            className={`filter-btn ${!categoryId ? 'active' : ''}`}
            onClick={() => setCategoryId(undefined)}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`filter-btn ${categoryId === cat.id ? 'active' : ''}`}
              onClick={() => setCategoryId(cat.id)}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* 商品列表 */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner" />
          <p>加载中...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-container">
          <p className="empty-icon">📦</p>
          <p>暂无商品，请换个关键词试试</p>
        </div>
      ) : (
        <>
          <p className="result-count">共 {total} 件非遗好物</p>
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
