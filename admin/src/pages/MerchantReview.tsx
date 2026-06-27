import { useState, useEffect, useCallback } from 'react';
import { Table, Tag, Button, Space, Modal, Input, message, Select } from 'antd';
import request from '../utils/request';

const STATUS_MAP: Record<number, { text: string; color: string }> = {
  0: { text: '待审核', color: 'orange' },
  1: { text: '已通过', color: 'green' },
  2: { text: '已驳回', color: 'red' },
};

export default function MerchantReview() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<number | undefined>();
  const [rejectModal, setRejectModal] = useState<{ visible: boolean; id: number | null; reason: string }>({ visible: false, id: null, reason: '' });

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params: any = { page: p, pageSize: 20 };
      if (statusFilter !== undefined) params.status = statusFilter;
      const res = await request.get('/api/merchant/list', { params });
      setData(res.data.list || []);
      setTotal(res.data.total || 0);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchData(page); }, [page, fetchData]);

  const handleApprove = async (id: number) => {
    try {
      await request.put(`/api/merchant/approve/${id}`);
      message.success('审核通过');
      fetchData(page);
    } catch (e: any) { message.error(e?.response?.data?.message || '操作失败'); }
  };

  const handleReject = async () => {
    if (!rejectModal.reason.trim()) { message.warning('请填写驳回原因'); return; }
    try {
      await request.put(`/api/merchant/reject/${rejectModal.id}`, { reason: rejectModal.reason });
      message.success('已驳回');
      setRejectModal({ visible: false, id: null, reason: '' });
      fetchData(page);
    } catch (e: any) { message.error(e?.response?.data?.message || '操作失败'); }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 50 },
    { title: '店铺名', dataIndex: 'shop_name', width: 140 },
    { title: '模块', dataIndex: 'module', width: 60, render: (v: string) => <Tag>{v}</Tag> },
    { title: '业务类型', dataIndex: 'business_type', width: 130 },
    { title: '用户', key: 'user', width: 110, render: (_: any, r: any) => `${r.user_nickname || ''} (${r.user_phone || r.user_id})` },
    { title: '联系人', dataIndex: 'contact_name', width: 80 },
    { title: '电话', dataIndex: 'contact_phone', width: 110 },
    { title: '店铺介绍', dataIndex: 'description', width: 150, ellipsis: true, render: (v: string) => v || '-' },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (s: number) => { const m = STATUS_MAP[s] || { text: '未知', color: 'default' }; return <Tag color={m.color}>{m.text}</Tag>; },
    },
    { title: '审核意见', dataIndex: 'review_comment', width: 120, render: (v: string) => v || '-' },
    { title: '申请时间', dataIndex: 'created_at', width: 150, render: (t: string) => new Date(t).toLocaleString('zh-CN') },
    {
      title: '操作', key: 'actions', width: 160, fixed: 'right' as const,
      render: (_: any, r: any) => r.status === 0 ? (
        <Space>
          <Button type="link" size="small" onClick={() => handleApprove(r.id)}>通过</Button>
          <Button type="link" size="small" danger onClick={() => setRejectModal({ visible: true, id: r.id, reason: '' })}>驳回</Button>
        </Space>
      ) : null,
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>🏪 商家入驻审核</h2>
      <Select placeholder="筛选状态" allowClear style={{ width: 140, marginBottom: 16 }} value={statusFilter}
        onChange={(v) => { setStatusFilter(v); setPage(1); }}
        options={Object.entries(STATUS_MAP).map(([k, v]) => ({ value: Number(k), label: v.text }))}
      />
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 1300 }}
        pagination={{ current: page, total, pageSize: 20, onChange: (p) => setPage(p), showTotal: (t) => `共 ${t} 条` }}
      />
      <Modal title="驳回申请" open={rejectModal.visible} onOk={handleReject} onCancel={() => setRejectModal({ visible: false, id: null, reason: '' })}
        okText="确认驳回" cancelText="取消">
        <Input.TextArea rows={3} value={rejectModal.reason} onChange={e => setRejectModal(prev => ({ ...prev, reason: e.target.value }))} placeholder="请填写驳回原因（必填）" />
      </Modal>
    </div>
  );
}
