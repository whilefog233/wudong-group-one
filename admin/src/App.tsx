import { Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import ProductForm from './pages/ProductForm';
import CategoryList from './pages/CategoryList';
import EvaluationList from './pages/EvaluationList';
import OrderList from './pages/OrderList';
import OrderDetail from './pages/OrderDetail';
import Dashboard from './pages/Dashboard';
import MerchantReview from './pages/MerchantReview';
import AuthGuard from './components/AuthGuard';
import AdminLayout from './components/AdminLayout';

export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1F5FA8',
        },
      }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/*"
          element={
            <AuthGuard>
              <AdminLayout>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/products" element={<ProductList />} />
                  <Route path="/products/create" element={<ProductForm />} />
                  <Route path="/products/edit/:id" element={<ProductForm />} />
                  <Route path="/categories" element={<CategoryList />} />
                  <Route path="/evaluations" element={<EvaluationList />} />
                  <Route path="/orders" element={<OrderList />} />
                  <Route path="/orders/:id" element={<OrderDetail />} />
                  <Route path="/merchants" element={<MerchantReview />} />
                </Routes>
              </AdminLayout>
            </AuthGuard>
          }
        />
      </Routes>
    </ConfigProvider>
  );
}
