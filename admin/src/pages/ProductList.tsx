import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Input, Select, Space, Popconfirm, Switch, Tag, message } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import request from '../utils/request';

interface Product {
  id: number;
  name: string;
  category_id: number;
  status: number;
  main_image: string;
  inheritor_info: string;
  created_at: string;
}

interface Category {
  id: number;
  name: string;
}

const categoryNames: Record<number, string> = { 1: '银饰', 2: '蜡染', 3: '刺绣' };

export default function ProductList() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState<number | undefined>();
  const [filterCategory, setFilterCategory] = useState<number | undefined>();

  const fetchCategories = async () => {
    try {
      const res = await request.get('/api/product-category/list');
      setCategories(res.data || []);
    } catch {}
  };

  const fetchProducts = useCallback(async (page = 1, pageSize = 20) => {
    setLoading(true);
    try {
      const params: any = { page, pageSize };
      if (keyword) params.keyword = keyword;
      if (filterStatus !== undefined) params.status = filterStatus;
      if (filterCategory) params.categoryId = filterCategory;

      const res = await request.get('/api/product/list', { params });
      setProducts(res.data.list || []);
      setPagination({
        current: res.data.page,
        pageSize: res.data.pageSize,
        total: res.data.total,
      });
    } catch {} finally {
      setLoading(false);
    }
  }, [keyword, filterStatus, filterCategory]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (id: number) => {
    try {
      await request.delete(`/api/product/delete/${id}`);
      message.success('删除成功');
      fetchProducts(pagination.current, pagination.pageSize);
    } catch {}
  };

  const handleToggleStatus = async (id: number, checked: boolean) => {
    try {
      await request.put(`/api/product/toggle-status/${id}`);
      message.success(checked ? '已上架' : '已下架');
      fetchProducts(pagination.current, pagination.pageSize);
    } catch {}
  };

  const columns: ColumnsType<Product> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
    },
    {
      title: '主图',
      dataIndex: 'main_image',
      width: 80,
      render: (url: string) => (
        <img
          src={url || 'https://picsum.photos/seed/placeholder/80/60'}
          alt=""
          style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }}
        />
      ),
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      width: 180,
    },
    {
      title: '分类',
      dataIndex: 'category_id',
      width: 80,
      render: (id: number) => (
        <Tag color="orange">{categoryNames[id] || '未知'}</Tag>
      ),
    },
    {
      title: '销量',
      dataIndex: 'sales',
      width: 70,
      render: (v: number) => v || 0,
    },
    {
      title: '传承人',
      dataIndex: 'inheritor_info',
      width: 180,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number, record: Product) => (
        <Switch
          checked={status === 1}
          checkedChildren="在售"
          unCheckedChildren="下架"
          onChange={(checked) => handleToggleStatus(record.id, checked)}
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      width: 160,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: Product) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(`/products/edit/${record.id}`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除该商品吗？（软删除）"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* 工具栏 */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <Input
          placeholder="搜索商品名称/描述"
          prefix={<SearchOutlined />}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onPressEnter={() => fetchProducts(1, pagination.pageSize)}
          style={{ width: 240 }}
          allowClear
        />
        <Select
          placeholder="按状态筛选"
          value={filterStatus}
          onChange={(v) => setFilterStatus(v)}
          allowClear
          style={{ width: 140 }}
          options={[
            { label: '在售', value: 1 },
            { label: '下架', value: 0 },
          ]}
        />
        <Select
          placeholder="按分类筛选"
          value={filterCategory}
          onChange={(v) => setFilterCategory(v)}
          allowClear
          style={{ width: 140 }}
          options={categories.map((c) => ({ label: c.name, value: c.id }))}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/products/create')}>
          新增商品
        </Button>
      </div>

      {/* 表格 */}
      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1100 }}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
        onChange={(pag) => {
          fetchProducts(pag.current!, pag.pageSize!);
        }}
      />
    </div>
  );
}
