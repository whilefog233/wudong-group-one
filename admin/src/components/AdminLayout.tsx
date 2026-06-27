import { ReactNode } from 'react';
import { Layout, Menu, Button, theme } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ShopOutlined,
  AppstoreOutlined,
  LogoutOutlined,
  StarOutlined,
  OrderedListOutlined,
  DashboardOutlined,
  AuditOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '数据统计' },
  { key: '/products', icon: <ShopOutlined />, label: '商品管理' },
  { key: '/categories', icon: <AppstoreOutlined />, label: '分类管理' },
  { key: '/orders', icon: <OrderedListOutlined />, label: '订单管理' },
  { key: '/evaluations', icon: <StarOutlined />, label: '评价管理' },
  { key: '/merchants', icon: <AuditOutlined />, label: '商家入驻审核' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();

  // 读取角色
  const infoStr = localStorage.getItem('admin_info') || '{}';
  const adminInfo = JSON.parse(infoStr);
  const isMerchant = adminInfo.role === 'merchant';
  const shopName = adminInfo.shopName || '我的店铺';

  // 商家菜单
  const merchantMenuItems = [
    { key: '/products', icon: <ShopOutlined />, label: '商品管理' },
    { key: '/orders', icon: <OrderedListOutlined />, label: '订单管理' },
  ];

  const visibleItems = isMerchant ? merchantMenuItems : menuItems;

  const selectedKey = visibleItems.find((item) =>
    location.pathname.startsWith(item.key)
  )?.key || '/dashboard';

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_info');
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={220}>
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 18,
            fontWeight: 700,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {isMerchant ? '🏪 ' + shopName : '👘 衣·非遗后台'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={visibleItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: colorBgContainer,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 600 }}>
            {isMerchant ? shopName + ' — 商家后台' : '衣·非遗商品 — 管理后台'}
          </span>
          <Button
            type="text"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
            danger
          >
            退出登录
          </Button>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            minHeight: 280,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
