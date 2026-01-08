import { Transfer } from '../../domain/entities/transfer.entity';

export interface TransferRepository {
  save(transfer: Transfer): Promise<void>;
  findByCompanyId(companyId: string): Promise<Transfer[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<Transfer[]>;
  findAll(): Promise<Transfer[]>;
}
