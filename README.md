# 乌东文旅平台 — 第一组：衣·非遗商品

> **Slogan**: 匠心传承，衣脉相承——用现代设计，续写非遗之美

## 模块简介

第一组负责"衣·非遗商品"模块，涵盖银饰、蜡染、刺绣等非遗手工艺商品的在线展示与电商功能。

## 核心数据表

| 表名 | 说明 |
|------|------|
| product_category | 商品分类（银饰/蜡染/刺绣） |
| product | 商品主表（含工艺介绍、传承人信息） |
| product_sku | 商品SKU（规格、价格、库存） |
| product_image | 商品多图 |
| favorite | 用户收藏 |
| admin_user | 管理员 |

## 项目结构

```
wudong-group1/
├── backend/          # Express + TypeORM + MySQL（端口 3000）
├── web/              # React 18 + Vite（端口 5173）
├── miniprogram/      # 微信小程序原生开发
├── admin/            # React 18 + Vite + Ant Design（端口 5174）
├── docs/             # 接口文档 & Postman 测试截图
└── README.md
```

## 快速启动

### 1. 后端

```bash
cd backend
npm install
# 确保 MySQL 已运行，修改 src/config/database.ts 中的数据库连接信息
# 执行 sql/init.sql 建表
npm run dev
```

### 2. PC Web 端

```bash
cd web
npm install
npm run dev
# 浏览器访问 http://localhost:5173
```

### 3. 管理后台

```bash
cd admin
npm install
npm run dev
# 浏览器访问 http://localhost:5174
# 默认管理员账号：admin / 123456
```

### 4. 微信小程序

1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram/` 目录
3. 在「详情 → 本地设置」中勾选「不校验合法域名」

## 接口规范

- 统一响应格式：`{ "code": 200, "message": "success", "data": {...} }`
- 分页：`?page=1&pageSize=20` → `{ total, page, pageSize, list }`
- REST 风格路径，全小写+连字符
- 管理接口需 JWT Bearer Token 鉴权

## 管理后台额外功能

✅ 商品上下架切换（在售/下架状态管理）
