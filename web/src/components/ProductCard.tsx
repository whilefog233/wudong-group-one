import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    subtitle?: string;
    market_price?: number;
    sales?: number;
    description: string;
    main_image: string;
    category_id: number;
    status: number;
    inheritor_info?: string;
  };
}

const categoryNames: Record<number, string> = {
  1: '银饰',
  2: '蜡染',
  3: '刺绣',
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link to={`/detail/${product.id}`} className="product-card">
      <div className="card-img">
        <img
          src={product.main_image || 'https://loremflickr.com/400/300/intangible,cultural,heritage'}
          alt={product.name}
          loading="lazy"
        />
        {product.status === 0 && <span className="badge-offline">已下架</span>}
        <span className="badge-category">{categoryNames[product.category_id] || '非遗'}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        {product.subtitle && <p className="card-subtitle">{product.subtitle}</p>}
        <p className="card-desc">{product.description?.slice(0, 60) || '暂无描述'}...</p>
        <div className="card-price-row">
          {product.market_price ? <span className="card-market-price">¥{product.market_price}</span> : null}
          {product.sales !== undefined && product.sales > 0 && <span className="card-sales">已售 {product.sales}</span>}
        </div>
        {product.inheritor_info && (
          <p className="card-inheritor">🧑‍🎨 {product.inheritor_info.slice(0, 20)}...</p>
        )}
      </div>
    </Link>
  );
}
