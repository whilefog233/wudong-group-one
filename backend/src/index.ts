import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import { AppDataSource } from './config/database';

// 导入路由
import ProductCategoryController from './controller/ProductCategoryController';
import ProductController from './controller/ProductController';
import ProductSkuController from './controller/ProductSkuController';
import ProductImageController from './controller/ProductImageController';
import FavoriteController from './controller/FavoriteController';
import AdminController from './controller/AdminController';
import EvaluationController from './controller/EvaluationController';
import CartController from './controller/CartController';
import OrderController from './controller/OrderController';
import StatisticsController from './controller/StatisticsController';
import UserController from './controller/UserController';
import MerchantController from './controller/MerchantController';

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由注册（REST 风格，全小写 + 连字符）
app.use('/api/product-category', ProductCategoryController);
app.use('/api/product', ProductController);
app.use('/api/product-sku', ProductSkuController);
app.use('/api/product-image', ProductImageController);
app.use('/api/favorite', FavoriteController);
app.use('/api/admin', AdminController);
app.use('/api/evaluation', EvaluationController);
app.use('/api/cart', CartController);
app.use('/api/order', OrderController);
app.use('/api/statistics', StatisticsController);
app.use('/api/user', UserController);
app.use('/api/merchant', MerchantController);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ code: 200, message: 'ok', data: { time: new Date().toISOString() } });
});

// 启动
AppDataSource.initialize()
  .then(() => {
    console.log('✅ 数据库连接成功');
    app.listen(PORT, () => {
      console.log(`🚀 衣·非遗商品 后端服务已启动：http://localhost:${PORT}`);
      console.log(`📋 API 健康检查：http://localhost:${PORT}/api/health`);
    });
  })
  .catch((err) => {
    console.error('❌ 数据库连接失败:', err.message);
    console.log('⚠️  请确保 MySQL 已启动，并执行了 sql/init.sql');
  });
