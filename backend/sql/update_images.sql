-- ============================================
-- 更新商品图片为匹配的实物图片（使用 LoremFlickr 标签搜索）
-- ============================================

-- 1. 更新商品主图
UPDATE product SET main_image = 'https://loremflickr.com/600/400/silver,crown,traditional' WHERE id = 1;
UPDATE product SET main_image = 'https://loremflickr.com/600/400/silver,bracelet,handmade' WHERE id = 2;
UPDATE product SET main_image = 'https://loremflickr.com/600/400/batik,skirt,textile' WHERE id = 3;
UPDATE product SET main_image = 'https://loremflickr.com/600/400/batik,wall,art' WHERE id = 4;
UPDATE product SET main_image = 'https://loremflickr.com/600/400/embroidery,sachet,pouch' WHERE id = 5;
UPDATE product SET main_image = 'https://loremflickr.com/600/400/embroidery,bag,handmade' WHERE id = 6;

-- 2. 更新 SKU 图片（同产品不同规格用不同标签区分）
-- 产品1 - 苗族银花冠
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/silver,crown,craft' WHERE id = 1;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/silver,headdress,traditional' WHERE id = 2;

-- 产品2 - 手工银手镯
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/silver,bracelet,craft' WHERE id = 3;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/silver,bangle,small' WHERE id = 4;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/silver,bangle,medium' WHERE id = 5;

-- 产品3 - 蜡染百褶裙
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/batik,skirt,cloth' WHERE id = 6;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/batik,skirt,medium' WHERE id = 7;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/batik,skirt,long' WHERE id = 8;

-- 产品4 - 蜡染壁挂装饰
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/batik,tapestry,small' WHERE id = 9;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/batik,tapestry,large' WHERE id = 10;

-- 产品5 - 苗绣平安香囊
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/embroidery,sachet,red' WHERE id = 11;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/embroidery,sachet,blue' WHERE id = 12;

-- 产品6 - 苗绣手提包
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/embroidery,bag,standard' WHERE id = 13;
UPDATE product_sku SET image = 'https://loremflickr.com/600/400/embroidery,bag,premium' WHERE id = 14;

-- 3. 更新商品图片库（多图展示）
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/silver,crown,detail' WHERE id = 1;
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/silver,crown,closeup' WHERE id = 2;
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/silver,bracelet,detail' WHERE id = 3;
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/batik,skirt,detail' WHERE id = 4;
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/batik,wall,detail' WHERE id = 5;
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/embroidery,sachet,detail' WHERE id = 6;
UPDATE product_image SET image_url = 'https://loremflickr.com/600/400/embroidery,bag,detail' WHERE id = 7;
