import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import request from '../utils/request';
import SkuSelector from '../components/SkuSelector';

interface Sku {
  id: number;
  sku_name: string;
  price: number;
  stock: number;
  spec_info: any;
}

interface ProductImage {
  id: number;
  image_url: string;
}

interface Evaluation {
  id: number;
  rating: number;
  content: string;
  images: string[];
  merchant_reply: string;
  created_at: string;
}

interface ProductDetail {
  id: number;
  name: string;
  subtitle?: string;
  market_price?: number;
  sales?: number;
  description: string;
  craft_intro: string;
  inheritor_info: string;
  main_image: string;
  status: number;
  category_id: number;
  skus: Sku[];
  images: ProductImage[];
  sold_out: boolean;
  is_favorited: boolean;
}

const categoryNames: Record<number, string> = { 1: '银饰', 2: '蜡染', 3: '刺绣' };

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSku, setSelectedSku] = useState<Sku | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [evalSummary, setEvalSummary] = useState<any>({});
  const [cartLoading, setCartLoading] = useState(false);

  const userId = 1; // 模拟用户ID

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await request.get(`/api/product/detail/${id}`, {
          params: { userId },
        });
        setProduct(res.data);
        setFavorited(res.data.is_favorited);
        if (res.data.skus?.length > 0) {
          setSelectedSku(res.data.skus.find((s: Sku) => s.stock > 0) || res.data.skus[0]);
        }
        // 获取评价
        fetchEvaluations(Number(id));
      } catch (e) {
        console.error('加载详情失败', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const fetchEvaluations = async (productId: number) => {
    try {
      const [listRes, summaryRes] = await Promise.all([
        request.get('/api/evaluation/list', { params: { productId, page: 1, pageSize: 10 } }),
        request.get('/api/evaluation/summary', { params: { productId } }),
      ]);
      setEvaluations(listRes.data.list || []);
      setEvalSummary(summaryRes.data || {});
    } catch (e) { console.error(e); }
  };

  const handleAddToCart = async () => {
    if (!selectedSku || selectedSku.stock === 0) return;
    setCartLoading(true);
    try {
      await request.post('/api/cart/add', {
        userId, productId: Number(id), skuId: selectedSku.id, quantity: 1,
      });
      alert('已加入购物车');
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    } finally {
      setCartLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedSku || selectedSku.stock === 0) return;
    setCartLoading(true);
    try {
      await request.post('/api/cart/add', {
        userId, productId: Number(id), skuId: selectedSku.id, quantity: 1,
      });
      window.location.href = '/checkout';
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    } finally {
      setCartLoading(false);
    }
  };

  const handleFavorite = async () => {
    if (favLoading) return;
    setFavLoading(true);
    try {
      if (favorited) {
        await request.delete(`/api/favorite/remove/${id}`, { params: { userId } });
        setFavorited(false);
      } else {
        await request.post('/api/favorite/add', { userId, productId: Number(id) });
        setFavorited(true);
      }
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>加载中...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-container">
        <p className="empty-icon">🔍</p>
        <p>商品不存在或已下架</p>
        <button className="btn-back" onClick={() => navigate('/list')}>
          返回列表
        </button>
      </div>
    );
  }

  const allImages = product.images?.length > 0
    ? product.images.map((img) => img.image_url)
    : [product.main_image];

  return (
    <div className="page-detail">
      <button className="btn-back" onClick={() => navigate(-1)}>
        ← 返回
      </button>

      <div className="detail-layout">
        {/* 图片区 */}
        <div className="detail-images">
          <div className="main-image">
            <img src={product.main_image} alt={product.name} />
            {product.sold_out && <span className="badge-soldout">售罄</span>}
            {product.status === 0 && <span className="badge-offline">已下架</span>}
          </div>
          {allImages.length > 1 && (
            <div className="image-gallery">
              {allImages.map((url, idx) => (
                <img key={idx} src={url} alt={`${product.name}-${idx}`} />
              ))}
            </div>
          )}
        </div>

        {/* 信息区 */}
        <div className="detail-info">
          <span className="category-tag">
            {categoryNames[product.category_id] || '非遗商品'}
          </span>
          <h1>{product.name}</h1>
          {product.subtitle && <p className="subtitle">{product.subtitle}</p>}
          <p className="price">
            {selectedSku ? `¥${selectedSku.price}` : '价格面议'}
            {product.market_price && product.market_price > 0 && (
              <span className="market-price">¥{product.market_price}</span>
            )}
          </p>
          {product.sales !== undefined && product.sales > 0 && (
            <p className="sales-info">已售 {product.sales} 件</p>
          )}
          {product.sold_out && <p className="soldout-tip">⚠️ 该商品所有规格已售罄</p>}

          {/* SKU选择 */}
          <SkuSelector
            skus={product.skus || []}
            selectedId={selectedSku?.id || null}
            onSelect={setSelectedSku}
          />

          {/* 操作按钮 */}
          <div className="detail-actions">
            <button
              className={`btn-fav ${favorited ? 'favorited' : ''}`}
              onClick={handleFavorite}
              disabled={favLoading}
            >
              {favorited ? '❤️ 已收藏' : '🤍 收藏'}
            </button>
            <button
              className="btn-cart"
              disabled={product.sold_out || (selectedSku && selectedSku.stock === 0) || cartLoading}
              onClick={handleAddToCart}
            >
              🛒 加入购物车
            </button>
            <button
              className="btn-buy"
              disabled={product.sold_out || (selectedSku && selectedSku.stock === 0) || cartLoading}
              onClick={handleBuyNow}
            >
              {product.sold_out ? '已售罄' : '⚡ 立即购买'}
            </button>
          </div>

          {/* 商品描述 */}
          <div className="detail-desc">
            <h3>📝 商品描述</h3>
            <p>{product.description || '暂无描述'}</p>
          </div>

          {/* 工艺介绍 */}
          {product.craft_intro && (
            <div className="detail-craft">
              <h3>🛠️ 工艺介绍</h3>
              <p>{product.craft_intro}</p>
            </div>
          )}

          {/* 传承人信息 */}
          {product.inheritor_info && (
            <div className="detail-inheritor">
              <h3>🧑‍🎨 传承人信息</h3>
              <p>{product.inheritor_info}</p>
            </div>
          )}

          {/* 评价展示 */}
          <div className="detail-evaluations">
            <h3>⭐ 商品评价</h3>
            {evalSummary.total > 0 ? (
              <div className="eval-summary">
                <span className="eval-avg">{evalSummary.avgRating} 分</span>
                <span className="eval-count">共 {evalSummary.total} 条评价</span>
              </div>
            ) : (
              <p className="no-eval">暂无评价，购买后可评价</p>
            )}
            {evaluations.map(e => (
              <div key={e.id} className="eval-item">
                <div className="eval-item-header">
                  <span>{'⭐'.repeat(e.rating)}{'☆'.repeat(5 - e.rating)}</span>
                  <span className="eval-date">{new Date(e.created_at).toLocaleDateString('zh-CN')}</span>
                </div>
                {e.content && <p className="eval-content">{e.content}</p>}
                {e.images && e.images.length > 0 && (
                  <div className="eval-images">
                    {e.images.map((img: string, idx: number) => <img key={idx} src={img} alt="" />)}
                  </div>
                )}
                {e.merchant_reply && (
                  <div className="eval-reply"><strong>商家回复：</strong>{e.merchant_reply}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
