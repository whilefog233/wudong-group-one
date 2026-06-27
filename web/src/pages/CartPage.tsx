import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import request from '../utils/request';

interface CartItem {
  id: number;
  product_id: number;
  sku_id: number;
  quantity: number;
  selected: number;
  product_name: string;
  product_image: string;
  product_status: number;
  sku_name: string;
  sku_price: number;
  sku_stock: number;
  sku_image: string;
  invalid: boolean;
  invalid_reason: string;
}

export default function CartPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const userId = 1;

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/cart/list', { params: { userId } });
      setItems(res.data.list || []);
    } catch (e) {
      console.error('加载购物车失败', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleQuantity = async (item: CartItem, delta: number) => {
    const newQty = item.quantity + delta;
    if (newQty <= 0) return;
    try {
      await request.put(`/api/cart/update/${item.id}`, { quantity: newQty });
      fetchCart();
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    }
  };

  const handleToggle = async (item: CartItem) => {
    try {
      await request.put(`/api/cart/select/${item.id}`);
      fetchCart();
    } catch (e) { console.error(e); }
  };

  const handleSelectAll = async () => {
    const allSelected = items.filter(i => !i.invalid).every(i => i.selected === 1);
    try {
      await request.put('/api/cart/select-all', { userId, selected: allSelected ? 0 : 1 });
      fetchCart();
    } catch (e) { console.error(e); }
  };

  const handleRemove = async (id: number) => {
    try {
      await request.delete(`/api/cart/remove/${id}`);
      fetchCart();
    } catch (e) { console.error(e); }
  };

  const selectedItems = items.filter(i => i.selected === 1 && !i.invalid);
  const totalPrice = selectedItems.reduce((sum, i) => sum + i.sku_price * i.quantity, 0);
  const allSelected = items.filter(i => !i.invalid).length > 0 && items.filter(i => !i.invalid).every(i => i.selected === 1);

  if (loading) {
    return (
      <div className="page-cart">
        <h1 className="page-title">🛒 我的购物车</h1>
        <div className="loading-container"><div className="spinner" /><p>加载中...</p></div>
      </div>
    );
  }

  return (
    <div className="page-cart">
      <h1 className="page-title">🛒 我的购物车</h1>

      {items.length === 0 ? (
        <div className="empty-container">
          <p className="empty-icon">🛒</p>
          <p>购物车空空如也</p>
          <Link to="/list" className="btn-primary">去逛逛</Link>
        </div>
      ) : (
        <>
          <div className="cart-toolbar">
            <label className="select-all">
              <input type="checkbox" checked={allSelected} onChange={handleSelectAll} />
              <span>全选</span>
            </label>
          </div>

          <div className="cart-list">
            {items.map(item => (
              <div key={item.id} className={`cart-item ${item.invalid ? 'invalid' : ''}`}>
                <input
                  type="checkbox"
                  checked={item.selected === 1}
                  disabled={item.invalid}
                  onChange={() => handleToggle(item)}
                />
                <Link to={`/detail/${item.product_id}`} className="cart-item-img">
                  <img src={item.product_image || item.sku_image || 'https://picsum.photos/seed/placeholder/200/150'} alt={item.product_name} />
                </Link>
                <div className="cart-item-info">
                  <Link to={`/detail/${item.product_id}`} className="cart-item-name">{item.product_name}</Link>
                  <span className="cart-item-sku">{item.sku_name}</span>
                  {item.invalid && <span className="invalid-badge">{item.invalid_reason}</span>}
                </div>
                <div className="cart-item-price">¥{item.sku_price}</div>
                <div className="cart-item-qty">
                  <button onClick={() => handleQuantity(item, -1)} disabled={item.quantity <= 1}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleQuantity(item, 1)}>+</button>
                </div>
                <div className="cart-item-subtotal">¥{(item.sku_price * item.quantity).toFixed(2)}</div>
                <button className="cart-item-remove" onClick={() => handleRemove(item.id)}>删除</button>
              </div>
            ))}
          </div>

          <div className="cart-footer">
            <div className="cart-summary">
              <span>已选 {selectedItems.length} 件</span>
              <span className="cart-total">合计：<strong>¥{totalPrice.toFixed(2)}</strong></span>
            </div>
            <button
              className="btn-checkout"
              disabled={selectedItems.length === 0}
              onClick={() => navigate('/checkout')}
            >
              去结算
            </button>
          </div>
        </>
      )}
    </div>
  );
}
