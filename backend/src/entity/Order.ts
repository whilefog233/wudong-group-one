import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('order')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 32, unique: true })
  order_no: string;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0.00 })
  total_amount: number;

  @Column({ type: 'tinyint', default: 1, comment: '1=待付款 2=待发货 3=待收货 4=已完成 5=已取消 6=退款中 7=已退款' })
  status: number;

  @Column({ type: 'json', nullable: true })
  shipping_address: any;

  @Column({ type: 'varchar', length: 50, nullable: true })
  logistics_no: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  logistics_company: string;

  @Column({ type: 'datetime', nullable: true })
  pay_time: Date;

  @Column({ type: 'datetime', nullable: true })
  ship_time: Date;

  @Column({ type: 'datetime', nullable: true })
  complete_time: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'tinyint', default: 0 })
  is_deleted: number;
}
