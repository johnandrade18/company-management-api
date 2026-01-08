import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CompanyType } from '../../../domain/enums/company-type.enum';

@Entity('companies')
export class CompanyEntity {
  @PrimaryColumn({ type: 'varchar', length: 50 })
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({
    type: 'enum',
    enum: CompanyType,
  })
  type!: CompanyType;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  monthlyRevenue!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  annualRevenue!: number | null;

  @Column({ type: 'varchar', length: 20, default: 'ACTIVE' })
  status!: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}
