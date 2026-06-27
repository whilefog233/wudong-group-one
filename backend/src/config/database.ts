import { DataSource } from 'typeorm';
import { ProductCategory } from '../entity/ProductCategory';
import { Product } from '../entity/Product';
import { ProductSku } from '../entity/ProductSku';
import { ProductImage } from '../entity/ProductImage';
import { Favorite } from '../entity/Favorite';
import { AdminUser } from '../entity/AdminUser';
import { Evaluation } from '../entity/Evaluation';
import { Cart } from '../entity/Cart';
import { Order } from '../entity/Order';
import { OrderItem } from '../entity/OrderItem';
import { User } from '../entity/User';
import { MerchantApplication } from '../entity/MerchantApplication';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '123456',
  database: 'wudong_group1',
  synchronize: false, // 使用 init.sql 手动建表
  logging: false,
  entities: [ProductCategory, Product, ProductSku, ProductImage, Favorite, AdminUser, Evaluation, Cart, Order, OrderItem, User, MerchantApplication],
});
