import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Alert, Tag } from 'antd';
import { ShoppingOutlined, DollarOutlined, OrderedListOutlined, WarningOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import request from '../utils/request';

export default function Dashboard() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<any>({});
  const [hotProducts, setHotProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [ov, hp, ro, ls] = await Promise.all([
          request.get('/api/statistics/overview'),
          request.get('/api/statistics/hot-products', { params: { limit: 10 } }),
          request.get('/api/statistics/recent-orders', { params: { limit: 10 } }),
          request.get('/api/product/low-stock'),
        ]);
        setOverview(ov.data || {});
        setHotProducts(hp.data || []);
        setRecentOrders(ro.data || []);
        setLowStock(ls.data || []);
      } catch (e) {
        console.error('加载统计数据失败', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const hotColumns = [
    { title: '排名', key: 'rank', width: 60, render: (_: any, __: any, idx: number) => idx + 1 },
    { title: '商品名称', dataIndex: 'name' },
    { title: '销量', dataIndex: 'sales', width: 80 },
    { title: '状态', dataIndex: 'status', width: 80, render: (s: number) => s === 1 ? <Tag color="green">在售</Tag> : <Tag>下架</Tag> },
  ];

  const orderColumns = [
    { title: '订单编号', dataIndex: 'order_no', width: 160 },
    { title: '用户ID', dataIndex: 'user_id', width: 70 },
    { title: '金额', dataIndex: 'total_amount', width: 90, render: (v: number) => `¥${Number(v).toFixed(2)}` },
    { title: '商品', dataIndex: 'item_names', ellipsis: true },
    { title: '时间', dataIndex: 'created_at', width: 160, render: (t: string) => new Date(t).toLocaleString('zh-CN') },
  ];

  const stockColumns = [
    { title: '商品名称', dataIndex: 'name' },
    { title: '总库存', dataIndex: 'totalStock', width: 80, render: (v: number) => <Tag color="red">{v}</Tag> },
    { title: 'SKU数', key: 'skuCount', width: 70, render: (_: any, r: any) => r.skus?.length || 0 },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>📊 数据看板</h2>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card><Statistic title="商品总数" value={overview.totalProducts || 0} prefix={<ShoppingOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="订单总数" value={overview.totalOrders || 0} prefix={<OrderedListOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="今日销售额" value={overview.todaySales || 0} prefix={<DollarOutlined />} precision={2} suffix="元" /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="待处理" value={(overview.pendingOrders || 0) + (overview.refundingOrders || 0)} prefix={<WarningOutlined />} valueStyle={{ color: '#cf1322' }} /></Card>
        </Col>
      </Row>

      {lowStock.length > 0 && (
        <Alert
          type="warning"
          showIcon
          message={`库存预警：${lowStock.length} 个商品库存不足 10`}
          style={{ marginBottom: 16 }}
          action={<a onClick={() => navigate('/products')}>查看详情</a>}
        />
      )}

      <Row gutter={16}>
        <Col span={12}>
          <Card title="🔥 热销商品 TOP10" size="small">
            <Table columns={hotColumns} dataSource={hotProducts} rowKey="id" pagination={false} size="small" />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="⚠️ 库存预警（< 10）" size="small">
            <Table columns={stockColumns} dataSource={lowStock} rowKey="id" pagination={false} size="small" />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="📋 最近订单" size="small">
            <Table columns={orderColumns} dataSource={recentOrders} rowKey="id" pagination={false} size="small" scroll={{ x: 700 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
