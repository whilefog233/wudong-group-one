import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Form, Input, Select, Button, Space, message, Table, Modal, InputNumber, Popconfirm } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import request from '../utils/request';

const { TextArea } = Input;

interface Category {
  id: number;
  name: string;
}

interface SkuItem {
  id?: number;
  product_id?: number;
  sku_name: string;
  spec_info: string;
  price: number;
  stock: number;
  image: string;
}

export default function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  // SKU 相关状态
  const [skus, setSkus] = useState<SkuItem[]>([]);
  const [skuModalOpen, setSkuModalOpen] = useState(false);
  const [editingSku, setEditingSku] = useState<SkuItem | null>(null);
  const [skuForm] = Form.useForm();
  const [skuSaving, setSkuSaving] = useState(false);

  const loadProduct = () => {
    if (!isEdit) return;
    setLoading(true);
    request.get(`/api/product/detail/${id}`)
      .then((res) => {
        const p = res.data;
        form.setFieldsValue({
          name: p.name,
          subtitle: p.subtitle,
          category_id: p.category_id,
          description: p.description,
          craft_intro: p.craft_intro,
          inheritor_info: p.inheritor_info,
          main_image: p.main_image,
          market_price: p.market_price,
          status: p.status,
        });
        setSkus((p.skus || []).map((s: any) => ({
          id: s.id,
          sku_name: s.sku_name,
          spec_info: s.spec_info ? (typeof s.spec_info === 'string' ? s.spec_info : JSON.stringify(s.spec_info)) : '',
          price: s.price,
          stock: s.stock,
          image: s.image || '',
        })));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // 加载分类
    request.get('/api/product-category/list').then((res) => {
      setCategories(res.data || []);
    }).catch(() => {});

    loadProduct();
  }, [id]);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      if (isEdit) {
        await request.put(`/api/product/update/${id}`, values);
        message.success('商品信息更新成功');
      } else {
        await request.post('/api/product/create', values);
        message.success('创建成功');
      }
      navigate('/products');
    } catch {} finally {
      setLoading(false);
    }
  };

  // SKU 操作
  const openSkuModal = (sku?: SkuItem) => {
    if (sku) {
      setEditingSku(sku);
      skuForm.setFieldsValue(sku);
    } else {
      setEditingSku(null);
      skuForm.resetFields();
    }
    setSkuModalOpen(true);
  };

  const handleSkuSave = async () => {
    try {
      const values = await skuForm.validateFields();
      setSkuSaving(true);

      // 处理 spec_info：保持为字符串存储
      const payload = {
        ...values,
        product_id: Number(id),
        price: Number(values.price),
        stock: Number(values.stock),
      };

      if (editingSku?.id) {
        await request.put(`/api/product-sku/update/${editingSku.id}`, payload);
        message.success('SKU 更新成功');
      } else {
        await request.post('/api/product-sku/create', payload);
        message.success('SKU 创建成功');
      }

      setSkuModalOpen(false);
      loadProduct(); // 重新加载
    } catch {
      // 表单校验失败
    } finally {
      setSkuSaving(false);
    }
  };

  const handleSkuDelete = async (skuId: number) => {
    try {
      await request.delete(`/api/product-sku/delete/${skuId}`);
      message.success('SKU 已删除');
      loadProduct();
    } catch {}
  };

  const skuColumns = [
    { title: 'SKU 名称', dataIndex: 'sku_name', key: 'sku_name' },
    {
      title: '售价 (¥)',
      dataIndex: 'price',
      key: 'price',
      render: (v: number) => <span style={{ color: '#f5222d', fontWeight: 600 }}>¥{Number(v).toFixed(2)}</span>,
    },
    { title: '库存', dataIndex: 'stock', key: 'stock' },
    {
      title: '规格信息',
      dataIndex: 'spec_info',
      key: 'spec_info',
      render: (v: string) => v || '-',
    },
    {
      title: '图片',
      dataIndex: 'image',
      key: 'image',
      render: (v: string) => v ? <a href={v} target="_blank" rel="noreferrer">查看</a> : '-',
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: SkuItem) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openSkuModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此 SKU？"
            onConfirm={() => handleSkuDelete(record.id!)}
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
      <div style={{ marginBottom: 16 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/products')}
        >
          返回列表
        </Button>
      </div>

      <Card title={isEdit ? '编辑商品' : '新增商品'} loading={isEdit && loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 1, category_id: undefined }}
          style={{ maxWidth: 700 }}
        >
          <Form.Item
            name="name"
            label="商品名称"
            rules={[{ required: true, message: '请输入商品名称' }]}
          >
            <Input placeholder="例：苗族银花冠" />
          </Form.Item>

          <Form.Item name="subtitle" label="商品副标题">
            <Input placeholder="例：纯手工锻造·百鸟朝凤纹样" />
          </Form.Item>

          <Form.Item name="market_price" label="市场价 / 划线价（原价展示）">
            <Input placeholder="例：8800.00（留空则不显示）" />
          </Form.Item>

          <Form.Item
            name="category_id"
            label="商品分类"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="选择分类">
              {categories.map((c) => (
                <Select.Option key={c.id} value={c.id}>
                  {c.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="description" label="商品描述">
            <TextArea rows={3} placeholder="商品简要描述" />
          </Form.Item>

          <Form.Item name="craft_intro" label="工艺介绍">
            <TextArea rows={4} placeholder="详细工艺介绍（非遗技艺说明）" />
          </Form.Item>

          <Form.Item name="inheritor_info" label="传承人信息">
            <Input placeholder="例：传承人：龙通花（贵州省工艺美术大师）" />
          </Form.Item>

          <Form.Item name="main_image" label="商品主图 URL">
            <Input placeholder="https://example.com/image.jpg" />
          </Form.Item>

          <Form.Item name="status" label="商品状态">
            <Select>
              <Select.Option value={1}>在售</Select.Option>
              <Select.Option value={0}>下架</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                {isEdit ? '保存修改' : '创建商品'}
              </Button>
              <Button onClick={() => navigate('/products')}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* SKU 管理区域 — 仅编辑模式 */}
      {isEdit && (
        <Card
          title="SKU 管理（规格与价格）"
          style={{ marginTop: 24 }}
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openSkuModal()}>
              新增 SKU
            </Button>
          }
        >
          <Table
            columns={skuColumns}
            dataSource={skus}
            rowKey="id"
            pagination={false}
            locale={{ emptyText: '暂无 SKU，请点击"新增 SKU"添加' }}
          />
        </Card>
      )}

      {/* SKU 编辑弹窗 */}
      <Modal
        title={editingSku ? '编辑 SKU' : '新增 SKU'}
        open={skuModalOpen}
        onCancel={() => setSkuModalOpen(false)}
        onOk={handleSkuSave}
        confirmLoading={skuSaving}
        destroyOnClose
      >
        <Form form={skuForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="sku_name"
            label="SKU 名称"
            rules={[{ required: true, message: '请输入 SKU 名称' }]}
          >
            <Input placeholder="例：银色-小号 / 蓝色-中号" />
          </Form.Item>

          <Form.Item
            name="price"
            label="售价 (¥)"
            rules={[{ required: true, message: '请输入售价' }]}
          >
            <InputNumber
              min={0}
              precision={2}
              style={{ width: '100%' }}
              placeholder="实际销售价格"
            />
          </Form.Item>

          <Form.Item
            name="stock"
            label="库存数量"
            rules={[{ required: true, message: '请输入库存' }]}
          >
            <InputNumber min={0} precision={0} style={{ width: '100%' }} placeholder="库存数量" />
          </Form.Item>

          <Form.Item name="spec_info" label="规格信息（JSON）">
            <Input placeholder='例：{"颜色":"银色","尺寸":"均码"}' />
          </Form.Item>

          <Form.Item name="image" label="SKU 图片 URL">
            <Input placeholder="https://example.com/sku-image.jpg" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
