import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import request from '../utils/request';

const STATUS_NAMES: Record<number, string> = {
  1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成', 5: '已取消', 6: '退款中', 7: '已退款',
};
const STATUS_COLORS: Record<number, string> = {
  1: '#FF9800', 2: '#2196F3', 3: '#4CAF50', 4: '#9E9E9E', 5: '#F44336', 6: '#FF5722', 7: '#795548',
};

interface Order {
  id: number;
  order_no: string;
  total_amount: number;
  status: number;
  status_name: string;
  items: any[];
  created_at: string;
}

export default function OrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<number | undefined>();
  const userId = 1;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { userId, page: 1, pageSize: 50 };
      if (statusFilter) params.status = statusFilter;
      const res = await request.get('/api/order/list', { params });
      setOrders(res.data.list || []);
    } catch (e) {
      console.error('加载订单失败', e);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleConfirm = async (id: number) => {
    try {
      await request.put(`/api/order/confirm/${id}`, { userId });
      fetchOrders();
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    }
  };

  const handleRefund = async (id: number) => {
    if (!window.confirm('确定要申请退款吗？')) return;
    try {
      await request.put(`/api/order/refund/${id}`, { userId });
      fetchOrders();
    } catch (e: any) {
      alert(e?.response?.data?.message || '操作失败');
    }
  };

  return (
    <div className="page-orders">
      <h1 className="page-title">📋 我的订单</h1>

      <div className="status-tabs">
        <button className={`tab-btn ${!statusFilter ? 'active' : ''}`} onClick={() => setStatusFilter(undefined)}>全部</button>
        {Object.entries(STATUS_NAMES).map(([key, name]) => (
          <button
            key={key}
            className={`tab-btn ${statusFilter === Number(key) ? 'active' : ''}`}
            onClick={() => setStatusFilter(Number(key))}
          >
            {name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner" /><p>加载中...</p></div>
      ) : orders.length === 0 ? (
        <div className="empty-container">
          <p className="empty-icon">📦</p>
          <p>暂无订单</p>
          <Link to="/list" className="btn-primary">去逛逛</Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <span className="order-no">订单号：{order.order_no}</span>
                <span className="order-status" style={{ color: STATUS_COLORS[order.status] }}>{order.status_name}</span>
              </div>
              <div className="order-items">
                {(order.items || []).map((item: any, idx: number) => (
                  <div key={idx} className="order-item">
                    <img src={item.product_image || 'https://picsum.photos/seed/placeholder/80/60'} alt="" />
                    <div className="order-item-info">
                      <span>{item.sku_name}</span>
                      <span>¥{item.price} × {item.quantity}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="order-footer">
                <span className="order-total">合计：<strong>¥{Number(order.total_amount).toFixed(2)}</strong></span>
                <div className="order-actions">
                  <Link to={`/order/${order.id}`} className="btn-link">查看详情</Link>
                  {order.status === 3 && (
                    <button className="btn-primary btn-sm" onClick={() => handleConfirm(order.id)}>确认收货</button>
                  )}
                  {(order.status === 2 || order.status === 3) && (
                    <button className="btn-danger btn-sm" onClick={() => handleRefund(order.id)}>申请退款</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
