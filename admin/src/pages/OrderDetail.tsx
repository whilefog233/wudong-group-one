import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Descriptions, Tag, Table, Card, Button, Space } from 'antd';
import request from '../utils/request';

const STATUS_MAP: Record<number, { text: string; color: string }> = {
  1: { text: '待付款', color: 'orange' },
  2: { text: '待发货', color: 'blue' },
  3: { text: '待收货', color: 'green' },
  4: { text: '已完成', color: 'default' },
  5: { text: '已取消', color: 'red' },
  6: { text: '退款中', color: 'volcano' },
  7: { text: '已退款', color: 'purple' },
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await request.get(`/api/order/detail/${id}`);
      setOrder(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrder(); }, [id]);

  if (loading) return <Card loading />;
  if (!order) return <Card><p>订单不存在</p></Card>;

  const statusInfo = STATUS_MAP[order.status] || { text: '未知', color: 'default' };
  const addr = order.shipping_address;

  const itemColumns = [
    { title: '商品图片', dataIndex: 'product_image', width: 100, render: (url: string) => url ? <img src={url} alt="" style={{ width: 60 }} /> : '-' },
    { title: 'SKU名称', dataIndex: 'sku_name' },
    { title: '单价', dataIndex: 'price', render: (v: number) => `¥${Number(v).toFixed(2)}` },
    { title: '数量', dataIndex: 'quantity' },
    { title: '小计', key: 'subtotal', render: (_: any, r: any) => `¥${(Number(r.price) * r.quantity).toFixed(2)}` },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button onClick={() => navigate('/orders')}>← 返回订单列表</Button>
      </Space>

      <Card title={`订单详情 — ${order.order_no}`} extra={<Tag color={statusInfo.color}>{statusInfo.text}</Tag>}>
        <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
          <Descriptions.Item label="订单编号">{order.order_no}</Descriptions.Item>
          <Descriptions.Item label="用户ID">{order.user_id}</Descriptions.Item>
          <Descriptions.Item label="订单金额">¥{Number(order.total_amount).toFixed(2)}</Descriptions.Item>
          <Descriptions.Item label="订单状态"><Tag color={statusInfo.color}>{statusInfo.text}</Tag></Descriptions.Item>
          <Descriptions.Item label="创建时间">{new Date(order.created_at).toLocaleString('zh-CN')}</Descriptions.Item>
          <Descriptions.Item label="发货时间">{order.ship_time ? new Date(order.ship_time).toLocaleString('zh-CN') : '-'}</Descriptions.Item>
          <Descriptions.Item label="完成时间">{order.complete_time ? new Date(order.complete_time).toLocaleString('zh-CN') : '-'}</Descriptions.Item>
          <Descriptions.Item label="物流信息">{order.logistics_company ? `${order.logistics_company}: ${order.logistics_no}` : '-'}</Descriptions.Item>
        </Descriptions>

        {addr && (
          <Card title="📍 收货地址" size="small" style={{ marginBottom: 24 }}>
            <p>{addr.name} — {addr.phone}</p>
            <p>{addr.province} {addr.city} {addr.district} {addr.detail}</p>
          </Card>
        )}

        <Card title="📦 商品明细" size="small">
          <Table
            columns={itemColumns}
            dataSource={order.items || []}
            rowKey={(r: any) => r.id || r.sku_id}
            pagination={false}
            summary={() => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={3} align="right">
                  <strong>合计：</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3}>{order.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0} 件</Table.Summary.Cell>
                <Table.Summary.Cell index={4}>
                  <strong>¥{Number(order.total_amount).toFixed(2)}</strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
        </Card>
      </Card>
    </div>
  );
}
