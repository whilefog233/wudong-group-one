import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('product')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  category_id: number;

  @Column({ type: 'int', nullable: true })
  merchant_id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  subtitle: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  market_price: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  craft_intro: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  inheritor_info: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  main_image: string;

  @Column({ type: 'tinyint', default: 1, comment: '1=在售 0=下架' })
  status: number;

  @Column({ type: 'int', default: 0 })
  sales: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'tinyint', default: 0 })
  is_deleted: number;
}
