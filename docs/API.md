# 衣·非遗商品 — 接口文档

> 后端基础地址：`http://localhost:3000`

## 通用规范

- **响应格式**：`{ "code": 200, "message": "success", "data": {...} }`
- **分页请求**：`?page=1&pageSize=20`
- **分页响应**：`{ "total": 100, "page": 1, "pageSize": 20, "list": [...] }`
- **鉴权**：管理接口需 `Authorization: Bearer <token>` 请求头
- **状态码**：200=成功, 400=参数错误, 401=未登录, 403=无权限, 404=不存在, 500=服务器错误

---

## 一、商品分类 `/api/product-category`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list` | 获取分类列表（树形） | 否 |
| GET | `/detail/:id` | 获取分类详情 | 否 |
| POST | `/create` | 新增分类 | 是 |
| PUT | `/update/:id` | 更新分类 | 是 |
| DELETE | `/delete/:id` | 删除分类（软删除） | 是 |

---

## 二、商品 `/api/product`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list?page=1&pageSize=20&categoryId=&keyword=&status=` | 商品列表（分页+筛选） | 否 |
| GET | `/detail/:id?userId=` | 商品详情（含SKU、图片、是否收藏） | 否 |
| POST | `/create` | 新增商品 | 是 |
| PUT | `/update/:id` | 更新商品 | 是 |
| DELETE | `/delete/:id` | 删除商品（软删除） | 是 |
| PUT | `/toggle-status/:id` | 商品上下架切换 | 是 |

### 商品详情响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "name": "苗族银花冠",
    "description": "纯手工锻造...",
    "craft_intro": "苗族银饰锻造技艺...",
    "inheritor_info": "传承人：龙通花...",
    "main_image": "https://...",
    "status": 1,
    "category_id": 1,
    "sold_out": false,
    "is_favorited": false,
    "skus": [
      { "id": 1, "sku_name": "标准款", "price": 6800.00, "stock": 3, "spec_info": {...} }
    ],
    "images": [
      { "id": 1, "image_url": "https://...", "sort_order": 0 }
    ]
  }
}
```

---

## 三、商品SKU `/api/product-sku`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list?productId=` | 获取SKU列表 | 否 |
| GET | `/detail/:id` | 获取SKU详情 | 否 |
| POST | `/create` | 新增SKU | 是 |
| PUT | `/update/:id` | 更新SKU | 是 |
| DELETE | `/delete/:id` | 删除SKU（软删除） | 是 |

---

## 四、商品图片 `/api/product-image`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list?productId=` | 获取图片列表 | 否 |
| POST | `/create` | 新增图片 | 是 |
| DELETE | `/delete/:id` | 删除图片（软删除） | 是 |

---

## 五、收藏 `/api/favorite`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list?userId=&page=1&pageSize=20` | 收藏列表（关联商品信息） | 否 |
| POST | `/add` | 添加收藏（去重校验） | 否 |
| DELETE | `/remove/:productId?userId=` | 取消收藏 | 否 |

---

## 六、管理员认证 `/api/admin`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| POST | `/login` | 管理员登录，返回JWT token | 否 |
| GET | `/check` | 验证token有效性 | 是 |

### 登录请求

```json
POST /api/admin/login
{ "username": "admin", "password": "123456" }
```

### 登录响应

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "admin": { "id": 1, "username": "admin", "nickname": "系统管理员" }
  }
}
```

---

---
## 七、评价 `/api/evaluation`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list?productId=&page=&pageSize=` | 获取商品评价列表 | 否 |
| GET | `/summary?productId=` | 获取商品评分汇总（平均分+各星级数量） | 否 |
| GET | `/my?userId=&page=&pageSize=` | 获取用户评价列表 | 否 |
| GET | `/admin-list?page=&pageSize=` | 获取所有评价（管理后台） | 是 |
| POST | `/create` | 创建评价 `{orderId,productId,userId,rating,content,images}` | 否 |
| PUT | `/follow-up/:id` | 追评 `{userId,text}` | 否 |
| PUT | `/reply/:id` | 商家回复 `{reply}` | 是 |
| PUT | `/hide/:id` | 隐藏评价（软删除） | 是 |

---
## 八、购物车 `/api/cart`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/list?userId=` | 获取购物车列表（含商品/SKU信息+失效标记） | 否 |
| POST | `/add` | 添加到购物车 `{userId,productId,skuId,quantity}` | 否 |
| PUT | `/update/:id` | 更新数量 `{quantity}` | 否 |
| PUT | `/select/:id` | 切换选中状态 | 否 |
| PUT | `/select-all` | 全选/取消全选 `{userId,selected}` | 否 |
| DELETE | `/remove/:id` | 删除购物车项 | 否 |
| DELETE | `/clear?userId=` | 清空购物车 | 否 |

---
## 九、订单 `/api/order`

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| POST | `/create` | 从购物车创建订单 `{userId,shippingAddress}` | 否 |
| POST | `/direct-buy` | 立即购买 `{userId,productId,skuId,quantity,shippingAddress}` | 否 |
| GET | `/list?userId=&status=&page=&pageSize=` | 用户订单列表 | 否 |
| GET | `/admin-list?status=&page=&pageSize=` | 管理员订单列表 | 是 |
| GET | `/detail/:id` | 订单详情 | 否 |
| PUT | `/ship/:id` | 发货 `{logisticsNo,logisticsCompany}` | 是 |
| PUT | `/confirm/:id` | 确认收货 `{userId}` | 否 |
| PUT | `/refund/:id` | 申请退款 `{userId}` | 否 |
| PUT | `/approve-refund/:id` | 审核通过退款 | 是 |

---
## 十、数据统计 `/api/statistics`（均需鉴权）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/overview` | 数据看板概览（商品总数/订单数/今日销售额/待处理） |
| GET | `/hot-products?limit=10` | 热销商品排行 |
| GET | `/order-trend?days=7` | 订单趋势 |
| GET | `/recent-orders?limit=10` | 最近订单 |

---
## 十一、商品库存预警 `/api/product`（已有路由）

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/low-stock` | 获取库存不足（总库存<10）的商品列表 | 是 |

---
## 测试账号

| 角色 | 账号 | 密码 |
|------|------|------|
| 管理员 | admin | 123456 |
