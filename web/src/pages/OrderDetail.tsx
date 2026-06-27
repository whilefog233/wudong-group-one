import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import request from '../utils/request';

const STATUS_NAMES: Record<number, string> = {
  1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成', 5: '已取消', 6: '退款中', 7: '已退款',
};

interface OrderDetail {
  id: number;
  order_no: string;
  total_amount: number;
  status: number;
  status_name: string;
  shipping_address: any;
  logistics_no: string;
  logistics_company: string;
  items: any[];
  created_at: string;
  ship_time: string;
  complete_time: string;
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const userId = 1;

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await request.get(`/api/order/detail/${id}`);
        setOrder(res.data);
      } catch (e) {
        console.error('加载订单详情失败', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleConfirm = async () => {
    try {
      await request.put(`/api/order/confirm/${id}`, { userId });
      alert('确认收货成功');
      const res = await request.get(`/api/order/detail/${id}`);
      setOrder(res.data);
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    }
  };

  const handleRefund = async () => {
    if (!window.confirm('确定要申请退款吗？')) return;
    try {
      await request.put(`/api/order/refund/${id}`, { userId });
      alert('退款申请已提交');
      const res = await request.get(`/api/order/detail/${id}`);
      setOrder(res.data);
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    }
  };

  if (loading) {
    return (
      <div className="page-order-detail">
        <div className="loading-container"><div className="spinner" /><p>加载中...</p></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page-order-detail">
        <div className="empty-container">
          <p className="empty-icon">📦</p>
          <p>订单不存在</p>
          <button className="btn-primary" onClick={() => navigate(-1)}>返回</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-order-detail">
      <button className="btn-back" onClick={() => navigate(-1)}>← 返回</button>
      <h1 className="page-title">订单详情</h1>

      <div className="order-detail-card">
        <div className="detail-header">
          <span className="order-no">订单号：{order.order_no}</span>
          <span className="order-status-badge">{order.status_name}</span>
        </div>

        {/* 收货地址 */}
        {order.shipping_address && (
          <div className="detail-section">
            <h4>📍 收货地址</h4>
            <p>{order.shipping_address.name} {order.shipping_address.phone}</p>
            <p>{order.shipping_address.province} {order.shipping_address.city} {order.shipping_address.district} {order.shipping_address.detail}</p>
          </div>
        )}

        {/* 物流信息 */}
        {order.logistics_company && (
          <div className="detail-section">
            <h4>🚚 物流信息</h4>
            <p>{order.logistics_company}：{order.logistics_no}</p>
            {order.ship_time && <p>发货时间：{new Date(order.ship_time).toLocaleString('zh-CN')}</p>}
          </div>
        )}

        {/* 商品列表 */}
        <div className="detail-section">
          <h4>📦 商品明细</h4>
          {order.items.map((item: any, idx: number) => (
            <div key={idx} className="detail-item">
              <img src={item.product_image || 'https://picsum.photos/seed/placeholder/80/60'} alt="" />
              <div className="detail-item-info">
                <span>{item.sku_name}</span>
                <span>¥{Number(item.price).toFixed(2)} × {item.quantity}</span>
              </div>
              <span className="detail-item-subtotal">¥{(Number(item.price) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* 金额 */}
        <div className="detail-total">
          <span>订单总额：<strong>¥{Number(order.total_amount).toFixed(2)}</strong></span>
        </div>

        {/* 时间 */}
        <div className="detail-times">
          <span>创建时间：{new Date(order.created_at).toLocaleString('zh-CN')}</span>
          {order.ship_time && <span>发货时间：{new Date(order.ship_time).toLocaleString('zh-CN')}</span>}
          {order.complete_time && <span>完成时间：{new Date(order.complete_time).toLocaleString('zh-CN')}</span>}
        </div>

        {/* 操作按钮 */}
        <div className="detail-actions">
          {order.status === 3 && (
            <button className="btn-primary" onClick={handleConfirm}>确认收货</button>
          )}
          {(order.status === 2 || order.status === 3) && (
            <button className="btn-danger" onClick={handleRefund}>申请退款</button>
          )}
        </div>
      </div>
    </div>
  );
}
