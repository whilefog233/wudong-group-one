require('reflect-metadata');
require('ts-node/register/transpile-only');

const mysql = require('mysql2/promise');
const { AppDataSource } = require('./src/config/database');

async function main() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '123456',
    multipleStatements: true,
  });

  await connection.query(
    'CREATE DATABASE IF NOT EXISTS wudong_group1 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
  );
  await connection.end();

  AppDataSource.setOptions({ synchronize: true, logging: false });
  await AppDataSource.initialize();

  const categoryRepo = AppDataSource.getRepository('ProductCategory');
  const productRepo = AppDataSource.getRepository('Product');
  const skuRepo = AppDataSource.getRepository('ProductSku');
  const imageRepo = AppDataSource.getRepository('ProductImage');
  const adminRepo = AppDataSource.getRepository('AdminUser');

  if ((await categoryRepo.count()) === 0) {
    await categoryRepo.save([
      { name: '银饰', icon: 'silver', sort_order: 1, parent_id: null },
      { name: '蜡染', icon: 'batik', sort_order: 2, parent_id: null },
      { name: '刺绣', icon: 'embroidery', sort_order: 3, parent_id: null },
    ]);
  }

  if ((await adminRepo.count()) === 0) {
    await adminRepo.save({
      username: 'admin',
      password: '$2b$10$5M4P.TySSPAI92N7ibK1j.M63grN12l9rx3mXJcNBZ17t2mzy6rwS',
      nickname: '系统管理员',
      role: 'admin',
    });
  }

  if ((await productRepo.count()) === 0) {
    const products = await productRepo.save([
      {
        category_id: 1,
        name: '苗族银花冠',
        subtitle: '纯手工锻造',
        market_price: 7800,
        description: '传统银饰工艺商品展示。',
        craft_intro: '经熔银、锤打、拉丝、掐丝等工序完成。',
        inheritor_info: '传承人：龙通花',
        main_image: 'https://loremflickr.com/600/400/silver,crown,traditional',
        status: 1,
        sales: 26,
      },
      {
        category_id: 2,
        name: '蜡染百褶裙',
        subtitle: '蓝白纹样',
        market_price: 1080,
        description: '贵州丹寨蜡染布艺。',
        craft_intro: '以蜂蜡防染，再经蓝靛浸染、去蜡而成。',
        inheritor_info: '传承人：杨芳',
        main_image: 'https://loremflickr.com/600/400/batik,skirt,textile',
        status: 1,
        sales: 43,
      },
      {
        category_id: 3,
        name: '苗绣平安香囊',
        subtitle: '随身配饰',
        market_price: 168,
        description: '双面刺绣香囊，寓意平安吉祥。',
        craft_intro: '一针一线完成传统苗绣纹样。',
        inheritor_info: '传承人：张桃英',
        main_image: 'https://loremflickr.com/600/400/embroidery,sachet,pouch',
        status: 1,
        sales: 128,
      },
    ]);

    for (const product of products) {
      await skuRepo.save({
        product_id: product.id,
        sku_name: '默认规格',
        spec_info: { spec: '标准款' },
        price: product.id === 1 ? 6800 : product.id === 2 ? 880 : 128,
        stock: 20,
        image: product.main_image,
      });
      await imageRepo.save({
        product_id: product.id,
        image_url: product.main_image,
        sort_order: 0,
      });
    }
  }

  await AppDataSource.destroy();
  console.log('database ready');
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
