import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', { nullable: false, length: 255 })
  name!: string;

  @Column('decimal', { nullable: false, precision: 10, scale: 2 })
  price!: number;

  @Column({ type: 'varchar', nullable: true, length: 255 })
  image!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
