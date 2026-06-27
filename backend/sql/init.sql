-- ============================================
-- 第一组：衣·非遗商品 — 数据库初始化脚本
-- ============================================

CREATE DATABASE IF NOT EXISTS wudong_group1 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wudong_group1;

-- -------------------------------------------
-- 1. 商品分类表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS product_category (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(255) DEFAULT NULL COMMENT '分类图标',
  sort_order INT DEFAULT 0 COMMENT '排序',
  parent_id INT DEFAULT NULL COMMENT '父级分类ID',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类表';

-- -------------------------------------------
-- 2. 商品表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS product (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL COMMENT '分类ID',
  name VARCHAR(100) NOT NULL COMMENT '商品名称',
  description TEXT COMMENT '商品描述',
  craft_intro TEXT COMMENT '工艺介绍',
  inheritor_info VARCHAR(255) DEFAULT NULL COMMENT '传承人信息',
  main_image VARCHAR(500) DEFAULT NULL COMMENT '商品主图',
  status TINYINT DEFAULT 1 COMMENT '状态：1=在售 0=下架',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_category (category_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

-- -------------------------------------------
-- 3. 商品SKU表（库存挂在SKU表上）
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS product_sku (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL COMMENT '商品ID',
  sku_name VARCHAR(100) NOT NULL COMMENT 'SKU名称（如：银色-小号）',
  spec_info JSON DEFAULT NULL COMMENT '规格信息JSON',
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '价格',
  stock INT NOT NULL DEFAULT 0 COMMENT '库存数量',
  image VARCHAR(500) DEFAULT NULL COMMENT 'SKU图片',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品SKU表';

-- -------------------------------------------
-- 4. 商品图片表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS product_image (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL COMMENT '商品ID',
  image_url VARCHAR(500) NOT NULL COMMENT '图片URL',
  sort_order INT DEFAULT 0 COMMENT '排序',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品图片表';

-- -------------------------------------------
-- 5. 收藏表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS favorite (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '用户ID',
  product_id INT NOT NULL COMMENT '商品ID',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  UNIQUE INDEX idx_user_product (user_id, product_id),
  INDEX idx_user (user_id),
  INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- -------------------------------------------
-- 6. 管理员表
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS admin_user (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  password VARCHAR(255) NOT NULL COMMENT '密码（bcrypt加密）',
  nickname VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

-- ============================================
-- 初始数据
-- ============================================

-- 插入默认管理员（密码 123456 的 bcrypt 哈希）
INSERT INTO admin_user (username, password, nickname) VALUES
('admin', '$2b$10$5M4P.TySSPAI92N7ibK1j.M63grN12l9rx3mXJcNBZ17t2mzy6rwS', '系统管理员');

-- 插入示例分类
INSERT INTO product_category (name, icon, sort_order, parent_id) VALUES
('银饰', '🪙', 1, NULL),
('蜡染', '🎨', 2, NULL),
('刺绣', '🧵', 3, NULL);

-- 插入示例商品
INSERT INTO product (category_id, name, description, craft_intro, inheritor_info, main_image, status) VALUES
(1, '苗族银花冠', '纯手工锻造苗族传统银花冠，采用百鸟朝凤纹样，银光璀璨，展现苗族银饰精湛工艺。', '苗族银饰锻造技艺已被列入国家级非物质文化遗产。每一件银饰需经过熔银、锻打、拉丝、掐丝、镶嵌等数十道工序纯手工完成，全程不使用模具，完全依靠匠人双手与经验。', '传承人：龙通花（贵州省工艺美术大师，苗族银饰锻造技艺第五代传人）', 'https://loremflickr.com/600/400/silver,crown,traditional', 1),
(1, '手工银手镯', '非遗传承人手工打造，龙凤呈祥纹样，开口可调节设计，适合日常佩戴。', '采用传统錾刻工艺，以纯银为原料，经反复锻打成型，再以錾刀手工雕刻纹饰，每一件都是独一无二的艺术品。', '传承人：石丽平（国家级非遗代表性传承人）', 'https://loremflickr.com/600/400/silver,bracelet,handmade', 1),
(2, '蜡染百褶裙', '贵州丹寨苗族蜡染百褶裙，蓝白相间，蝴蝶纹与涡旋纹交织，古朴典雅。', '蜡染古称"蜡缬"，以蜂蜡为防染剂，用蜡刀蘸熔蜡在布上绘画，再经蓝靛浸染、去蜡而成。每一道纹样都承载着苗族先民的宇宙观与自然崇拜。', '传承人：杨芳（丹寨蜡染技艺传承人，从事蜡染创作40余年）', 'https://loremflickr.com/600/400/batik,skirt,textile', 1),
(2, '蜡染壁挂装饰', '纯手工蜡染棉麻壁挂，蝴蝶妈妈图腾，适合客厅书房装饰，民族风家居的点睛之笔。', '蝴蝶妈妈是苗族创世神话中的始祖图腾，用蜡染技法呈现这一古老意象，线条古朴有力，蓝白层次分明。', '传承人：王曜（蜡染技艺县级传承人）', 'https://loremflickr.com/600/400/batik,wall,art', 1),
(3, '苗绣平安香囊', '双面刺绣平安香囊，内装艾草香料，寓意平安吉祥，可作为车挂或随身配饰。', '苗绣以"破线绣"最为著名，一根丝线可劈成8-16股，绣出的图案细腻如画。色彩浓烈奔放，纹样以龙、凤、花、鸟为主，寓意美好。', '传承人：张桂英（苗绣技艺省级传承人）', 'https://loremflickr.com/600/400/embroidery,sachet,pouch', 1),
(3, '苗绣手提包', '现代设计与传统苗绣的完美结合，绣有吉祥花鸟纹，日常通勤也可背的非遗单品。', '在传统苗绣针法基础上融入现代设计理念，由绣娘一针一线耗时15天完成，兼具实用性与收藏价值。', '传承人：潘玉珍（苗绣技艺传承人，作品曾被中国美术馆收藏）', 'https://loremflickr.com/600/400/embroidery,bag,handmade', 1);

-- 插入示例SKU
INSERT INTO product_sku (product_id, sku_name, spec_info, price, stock, image) VALUES
(1, '银花冠-标准款', '{"尺寸": "均码", "重量": "约280g", "材质": "990纯银"}', 6800.00, 3, 'https://loremflickr.com/600/400/silver,crown,craft'),
(1, '银花冠-收藏款', '{"尺寸": "均码", "重量": "约350g", "材质": "999纯银", "附赠": "收藏证书+实木礼盒"}', 12800.00, 1, 'https://loremflickr.com/600/400/silver,headdress,traditional'),
(2, '银手镯-开口款', '{"尺寸": "开口可调", "重量": "约50g", "材质": "990纯银"}', 1280.00, 15, 'https://loremflickr.com/600/400/silver,bracelet,craft'),
(2, '银手镯-闭口款S', '{"尺寸": "内径56mm", "重量": "约55g", "材质": "990纯银"}', 1380.00, 8, 'https://loremflickr.com/600/400/silver,bangle,small'),
(2, '银手镯-闭口款M', '{"尺寸": "内径60mm", "重量": "约60g", "材质": "990纯银"}', 1380.00, 10, 'https://loremflickr.com/600/400/silver,bangle,medium'),
(3, '蜡染百褶裙-S', '{"尺码": "S", "裙长": "75cm", "腰围": "64-68cm"}', 880.00, 5, 'https://loremflickr.com/600/400/batik,skirt,cloth'),
(3, '蜡染百褶裙-M', '{"尺码": "M", "裙长": "80cm", "腰围": "70-74cm"}', 880.00, 8, 'https://loremflickr.com/600/400/batik,skirt,medium'),
(3, '蜡染百褶裙-L', '{"尺码": "L", "裙长": "85cm", "腰围": "76-80cm"}', 880.00, 3, 'https://loremflickr.com/600/400/batik,skirt,long'),
(4, '壁挂-小号', '{"尺寸": "60×40cm", "材质": "棉麻"}', 380.00, 12, 'https://loremflickr.com/600/400/batik,tapestry,small'),
(4, '壁挂-大号', '{"尺寸": "100×70cm", "材质": "棉麻"}', 680.00, 6, 'https://loremflickr.com/600/400/batik,tapestry,large'),
(5, '香囊-红色', '{"颜色": "红色", "尺寸": "约8×6cm"}', 128.00, 30, 'https://loremflickr.com/600/400/embroidery,sachet,red'),
(5, '香囊-蓝色', '{"颜色": "蓝色", "尺寸": "约8×6cm"}', 128.00, 25, 'https://loremflickr.com/600/400/embroidery,sachet,blue'),
(6, '手提包-标准款', '{"尺寸": "30×22×12cm", "材质": "棉麻+牛皮"}', 980.00, 10, 'https://loremflickr.com/600/400/embroidery,bag,standard'),
(6, '手提包-精品款', '{"尺寸": "35×25×14cm", "材质": "真丝+牛皮", "附赠": "防尘袋+保养手册"}', 1580.00, 5, 'https://loremflickr.com/600/400/embroidery,bag,premium');

-- 插入示例图片
INSERT INTO product_image (product_id, image_url, sort_order) VALUES
(1, 'https://loremflickr.com/600/400/silver,crown,detail', 0),
(1, 'https://loremflickr.com/600/400/silver,crown,closeup', 1),
(2, 'https://loremflickr.com/600/400/silver,bracelet,detail', 0),
(3, 'https://loremflickr.com/600/400/batik,skirt,detail', 0),
(4, 'https://loremflickr.com/600/400/batik,wall,detail', 0),
(5, 'https://loremflickr.com/600/400/embroidery,sachet,detail', 0),
(6, 'https://loremflickr.com/600/400/embroidery,bag,detail', 0);

-- ============================================
-- v2 新增：产品字段增强
-- ============================================
ALTER TABLE product ADD COLUMN IF NOT EXISTS subtitle VARCHAR(200) DEFAULT NULL COMMENT '商品副标题' AFTER name;
ALTER TABLE product ADD COLUMN IF NOT EXISTS market_price DECIMAL(10,2) DEFAULT NULL COMMENT '市场价/划线价' AFTER subtitle;
ALTER TABLE product ADD COLUMN IF NOT EXISTS sales INT DEFAULT 0 COMMENT '销量' AFTER status;

-- ============================================
-- v2 新增：评价表
-- ============================================
CREATE TABLE IF NOT EXISTS evaluation (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL COMMENT '订单ID',
  product_id INT NOT NULL COMMENT '商品ID',
  user_id INT NOT NULL COMMENT '用户ID',
  rating TINYINT NOT NULL COMMENT '评分 1-5',
  content TEXT COMMENT '评价内容',
  images JSON DEFAULT NULL COMMENT '评价图片JSON数组',
  follow_up_review TEXT DEFAULT NULL COMMENT '追评内容',
  merchant_reply TEXT DEFAULT NULL COMMENT '商家回复',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_product (product_id),
  INDEX idx_user (user_id),
  INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品评价表';

-- ============================================
-- v2 新增：购物车表
-- ============================================
CREATE TABLE IF NOT EXISTS cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '用户ID',
  product_id INT NOT NULL COMMENT '商品ID',
  sku_id INT NOT NULL COMMENT 'SKU ID',
  quantity INT NOT NULL DEFAULT 1 COMMENT '数量',
  selected TINYINT NOT NULL DEFAULT 1 COMMENT '是否选中 1=是 0=否',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_user (user_id),
  UNIQUE INDEX idx_user_sku (user_id, sku_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='购物车表';

-- ============================================
-- v2 新增：订单表
-- ============================================
CREATE TABLE IF NOT EXISTS `order` (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(32) NOT NULL UNIQUE COMMENT '订单编号',
  user_id INT NOT NULL COMMENT '用户ID',
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1=待付款 2=待发货 3=待收货 4=已完成 5=已取消 6=退款中 7=已退款',
  shipping_address JSON DEFAULT NULL COMMENT '收货地址JSON',
  logistics_no VARCHAR(50) DEFAULT NULL COMMENT '物流单号',
  logistics_company VARCHAR(50) DEFAULT NULL COMMENT '物流公司',
  pay_time DATETIME DEFAULT NULL COMMENT '付款时间',
  ship_time DATETIME DEFAULT NULL COMMENT '发货时间',
  complete_time DATETIME DEFAULT NULL COMMENT '完成时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_order_no (order_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- ============================================
-- v2 新增：订单明细表
-- ============================================
CREATE TABLE IF NOT EXISTS order_item (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL COMMENT '订单ID',
  product_id INT NOT NULL COMMENT '商品ID',
  sku_id INT NOT NULL COMMENT 'SKU ID',
  sku_name VARCHAR(100) NOT NULL COMMENT 'SKU名称快照',
  price DECIMAL(10, 2) NOT NULL COMMENT '购买时单价',
  quantity INT NOT NULL DEFAULT 1 COMMENT '数量',
  product_image VARCHAR(500) DEFAULT NULL COMMENT '商品图片快照',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_deleted TINYINT DEFAULT 0 COMMENT '软删除标志',
  INDEX idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';
