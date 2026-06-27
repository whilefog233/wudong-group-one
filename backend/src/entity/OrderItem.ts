import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('order_item')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  order_id: number;

  @Column({ type: 'int' })
  product_id: number;

  @Column({ type: 'int' })
  sku_id: number;

  @Column({ type: 'varchar', length: 100 })
  sku_name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  product_image: string;

  @CreateDateColumn()
  created_at: Date;

  @Column({ type: 'tinyint', default: 0 })
  is_deleted: number;
}
