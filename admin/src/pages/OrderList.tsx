import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Tag, Space, Select, message, Modal, Input } from 'antd';
import { useNavigate } from 'react-router-dom';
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

export default function OrderList() {
  const navigate = useNavigate();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<number | undefined>();
  const [shipModal, setShipModal] = useState<{ visible: boolean; id: number | null; no: string; company: string }>({
    visible: false, id: null, no: '', company: '顺丰速运',
  });
  const [shipLoading, setShipLoading] = useState(false);

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params: any = { page: p, pageSize: 20 };
      if (statusFilter) params.status = statusFilter;
      const res = await request.get('/api/order/admin-list', { params });
      setData(res.data.list || []);
      setTotal(res.data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchData(page); }, [page, fetchData]);

  const handleShip = async () => {
    if (!shipModal.no.trim()) {
      message.warning('请输入物流单号');
      return;
    }
    setShipLoading(true);
    try {
      await request.put(`/api/order/ship/${shipModal.id}`, {
        logisticsNo: shipModal.no,
        logisticsCompany: shipModal.company,
      });
      message.success('发货成功');
      setShipModal({ visible: false, id: null, no: '', company: '顺丰速运' });
      fetchData(page);
    } catch (e: any) {
      message.error(e?.response?.data?.message || '发货失败');
    } finally {
      setShipLoading(false);
    }
  };

  const handleRefund = async (id: number) => {
    try {
      await request.put(`/api/order/approve-refund/${id}`);
      message.success('退款审核通过');
      fetchData(page);
    } catch (e: any) {
      message.error(e?.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '订单编号', dataIndex: 'order_no', width: 160 },
    { title: '用户ID', dataIndex: 'user_id', width: 80 },
    {
      title: '金额', dataIndex: 'total_amount', width: 100,
      render: (v: number) => `¥${Number(v).toFixed(2)}`,
    },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (s: number) => {
        const info = STATUS_MAP[s] || { text: '未知', color: 'default' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '商品', key: 'items', width: 200,
      render: (_: any, record: any) => (record.items || []).map((i: any) => i.sku_name).join(', '),
    },
    {
      title: '物流', key: 'logistics', width: 150,
      render: (_: any, record: any) => record.logistics_company ? `${record.logistics_company}: ${record.logistics_no}` : '-',
    },
    {
      title: '创建时间', dataIndex: 'created_at', width: 160,
      render: (t: string) => new Date(t).toLocaleString('zh-CN'),
    },
    {
      title: '操作', key: 'actions', width: 200, fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/orders/${record.id}`)}>详情</Button>
          {record.status === 2 && (
            <Button type="link" size="small" onClick={() => setShipModal({ visible: true, id: record.id, no: '', company: '顺丰速运' })}>
              发货
            </Button>
          )}
          {record.status === 6 && (
            <Button type="link" size="small" onClick={() => handleRefund(record.id)}>通过退款</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>📦 订单管理</h2>
      <div style={{ marginBottom: 16 }}>
        <Select
          placeholder="筛选状态"
          allowClear
          style={{ width: 150 }}
          value={statusFilter}
          onChange={(v) => { setStatusFilter(v); setPage(1); }}
          options={Object.entries(STATUS_MAP).map(([k, v]) => ({ value: Number(k), label: v.text }))}
        />
      </div>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{
          current: page,
          total,
          pageSize: 20,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 条`,
        }}
      />

      <Modal
        title="发货"
        open={shipModal.visible}
        onOk={handleShip}
        onCancel={() => setShipModal({ visible: false, id: null, no: '', company: '顺丰速运' })}
        confirmLoading={shipLoading}
        okText="确认发货"
        cancelText="取消"
      >
        <div style={{ marginBottom: 12 }}>
          <span>物流公司：</span>
          <Input value={shipModal.company} onChange={e => setShipModal(prev => ({ ...prev, company: e.target.value }))} />
        </div>
        <div>
          <span>物流单号：</span>
          <Input value={shipModal.no} onChange={e => setShipModal(prev => ({ ...prev, no: e.target.value }))} placeholder="请输入物流单号" />
        </div>
      </Modal>
    </div>
  );
}
