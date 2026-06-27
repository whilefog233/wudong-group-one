import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('merchant_application')
export class MerchantApplication {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'varchar', length: 100 })
  shop_name: string;

  @Column({ type: 'varchar', length: 50, comment: '衣/食/住/行' })
  module: string;

  @Column({ type: 'varchar', length: 200 })
  business_type: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50 })
  contact_name: string;

  @Column({ type: 'varchar', length: 20 })
  contact_phone: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  materials: string;

  @Column({ type: 'tinyint', default: 0, comment: '0=待审核 1=已通过 2=已驳回' })
  status: number;

  @Column({ type: 'text', nullable: true })
  review_comment: string;

  @Column({ type: 'int', nullable: true })
  reviewed_by: number;

  @Column({ type: 'datetime', nullable: true })
  reviewed_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
