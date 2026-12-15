import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user';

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

  // Many products can belong to one user. Deleting the user keeps the products.
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner!: User | null;

  // The foreign key itself, so ownership can be checked without loading the user.
  @Column({ type: 'int', nullable: true })
  ownerId!: number | null;

  @CreateDateColumn()
  createdAt!: Date;
}
