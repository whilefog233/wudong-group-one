import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import request from '../utils/request';

interface CartItem {
  id: number;
  product_id: number;
  sku_id: number;
  quantity: number;
  selected: number;
  product_name: string;
  product_image: string;
  sku_name: string;
  sku_price: number;
  invalid: boolean;
}

interface ShippingAddress {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
}

export default function Checkout() {
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [address, setAddress] = useState<ShippingAddress>({
    name: '', phone: '', province: '贵州省', city: '黔东南苗族侗族自治州', district: '雷山县', detail: '',
  });
  const userId = 1;

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/cart/list', { params: { userId } });
      const selected = (res.data.list || []).filter((i: CartItem) => i.selected === 1 && !i.invalid);
      setItems(selected);
      if (selected.length === 0) {
        alert('没有选中商品，请先选择');
        navigate('/cart');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const updateField = (field: keyof ShippingAddress, value: string) => {
    setAddress(prev => ({ ...prev, [field]: value }));
  };

  const totalPrice = items.reduce((sum, i) => sum + i.sku_price * i.quantity, 0);

  const handleSubmit = async () => {
    if (!address.name || !address.phone || !address.detail) {
      alert('请填写完整的收货信息');
      return;
    }
    setSubmitting(true);
    try {
      const res = await request.post('/api/order/create', { userId, shippingAddress: address });
      alert(`下单成功！订单编号：${res.data.order_no}`);
      navigate('/orders');
    } catch (e: any) {
      alert(e?.response?.data?.message || '下单失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-checkout">
        <h1 className="page-title">📋 确认订单</h1>
        <div className="loading-container"><div className="spinner" /><p>加载中...</p></div>
      </div>
    );
  }

  return (
    <div className="page-checkout">
      <h1 className="page-title">📋 确认订单</h1>

      <div className="checkout-layout">
        <div className="checkout-main">
          {/* 收货地址 */}
          <section className="checkout-section">
            <h3>📍 收货地址</h3>
            <div className="address-form">
              <div className="form-row">
                <div className="form-group">
                  <label>收件人</label>
                  <input type="text" value={address.name} onChange={e => updateField('name', e.target.value)} placeholder="请输入姓名" />
                </div>
                <div className="form-group">
                  <label>手机号</label>
                  <input type="text" value={address.phone} onChange={e => updateField('phone', e.target.value)} placeholder="请输入手机号" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>省/市/区</label>
                  <div className="address-region">
                    <input type="text" value={address.province} onChange={e => updateField('province', e.target.value)} placeholder="省" />
                    <input type="text" value={address.city} onChange={e => updateField('city', e.target.value)} placeholder="市" />
                    <input type="text" value={address.district} onChange={e => updateField('district', e.target.value)} placeholder="区" />
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label>详细地址</label>
                <input type="text" value={address.detail} onChange={e => updateField('detail', e.target.value)} placeholder="街道/门牌号" />
              </div>
            </div>
          </section>

          {/* 商品列表 */}
          <section className="checkout-section">
            <h3>📦 商品明细</h3>
            <div className="checkout-items">
              {items.map(item => (
                <div key={item.id} className="checkout-item">
                  <img src={item.product_image || 'https://picsum.photos/seed/placeholder/120/90'} alt={item.product_name} />
                  <div className="checkout-item-info">
                    <span className="checkout-item-name">{item.product_name}</span>
                    <span className="checkout-item-sku">{item.sku_name}</span>
                  </div>
                  <span className="checkout-item-price">¥{item.sku_price} × {item.quantity}</span>
                  <span className="checkout-item-subtotal">¥{(item.sku_price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 订单汇总 */}
        <aside className="checkout-sidebar">
          <div className="order-summary-card">
            <h3>订单汇总</h3>
            <div className="summary-row">
              <span>商品数量</span>
              <span>{items.reduce((s, i) => s + i.quantity, 0)} 件</span>
            </div>
            <div className="summary-row">
              <span>商品总额</span>
              <span>¥{totalPrice.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>运费</span>
              <span className="free-shipping">包邮</span>
            </div>
            <div className="summary-row total">
              <span>应付总额</span>
              <span className="total-price">¥{totalPrice.toFixed(2)}</span>
            </div>
            <button className="btn-submit" onClick={handleSubmit} disabled={submitting}>
              {submitting ? '提交中...' : '提交订单'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
