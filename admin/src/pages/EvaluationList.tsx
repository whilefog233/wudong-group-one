import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Input, Rate, Popconfirm, message, Space, Tag } from 'antd';
import request from '../utils/request';

interface Evaluation {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  user_id: number;
  rating: number;
  content: string;
  images: string[];
  follow_up_review: string;
  merchant_reply: string;
  created_at: string;
}

export default function EvaluationList() {
  const [data, setData] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [replyModal, setReplyModal] = useState<{ visible: boolean; id: number | null; text: string }>({ visible: false, id: null, text: '' });
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchData = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await request.get('/api/evaluation/admin-list', { params: { page: p, pageSize: 20 } });
      setData(res.data.list || []);
      setTotal(res.data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(page); }, [page, fetchData]);

  const handleReply = async () => {
    if (!replyModal.text.trim()) {
      message.warning('请输入回复内容');
      return;
    }
    setReplyLoading(true);
    try {
      await request.put(`/api/evaluation/reply/${replyModal.id}`, { reply: replyModal.text });
      message.success('回复成功');
      setReplyModal({ visible: false, id: null, text: '' });
      fetchData(page);
    } catch (e: any) {
      message.error(e?.response?.data?.message || '回复失败');
    } finally {
      setReplyLoading(false);
    }
  };

  const handleHide = async (id: number) => {
    try {
      await request.put(`/api/evaluation/hide/${id}`);
      message.success('已隐藏');
      fetchData(page);
    } catch (e: any) {
      message.error(e?.response?.data?.message || '操作失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '商品', dataIndex: 'product_name', width: 150 },
    { title: '用户ID', dataIndex: 'user_id', width: 80 },
    {
      title: '评分', dataIndex: 'rating', width: 140,
      render: (r: number) => <Rate disabled value={r} />,
    },
    {
      title: '评价内容', dataIndex: 'content', width: 200,
      render: (t: string) => t ? (t.length > 40 ? t.slice(0, 40) + '...' : t) : '-',
    },
    {
      title: '图片', dataIndex: 'images', width: 80,
      render: (imgs: string[]) => imgs && imgs.length > 0 ? <Tag color="blue">{imgs.length}张</Tag> : '-',
    },
    {
      title: '追评', dataIndex: 'follow_up_review', width: 120,
      render: (t: string) => t ? <Tag color="green">有追评</Tag> : '-',
    },
    {
      title: '商家回复', dataIndex: 'merchant_reply', width: 120,
      render: (t: string) => t ? <Tag color="purple">已回复</Tag> : <Tag>未回复</Tag>,
    },
    {
      title: '评价时间', dataIndex: 'created_at', width: 160,
      render: (t: string) => new Date(t).toLocaleString('zh-CN'),
    },
    {
      title: '操作', key: 'actions', width: 200, fixed: 'right' as const,
      render: (_: any, record: Evaluation) => (
        <Space>
          {!record.merchant_reply && (
            <Button type="link" size="small" onClick={() => setReplyModal({ visible: true, id: record.id, text: '' })}>
              回复
            </Button>
          )}
          <Popconfirm title="确定隐藏该评价？" onConfirm={() => handleHide(record.id)}>
            <Button type="link" size="small" danger>隐藏</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>⭐ 评价管理</h2>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1300 }}
        pagination={{
          current: page,
          total,
          pageSize: 20,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 条`,
        }}
      />

      <Modal
        title="商家回复"
        open={replyModal.visible}
        onOk={handleReply}
        onCancel={() => setReplyModal({ visible: false, id: null, text: '' })}
        confirmLoading={replyLoading}
        okText="提交回复"
        cancelText="取消"
      >
        <Input.TextArea
          rows={4}
          value={replyModal.text}
          onChange={e => setReplyModal(prev => ({ ...prev, text: e.target.value }))}
          placeholder="请输入回复内容（仅可回复一次）"
        />
      </Modal>
    </div>
  );
}
