import { Injectable } from '@nestjs/common';
import { TransferRepository } from '../../application/ports/transfer.repository';
import { Transfer } from '../../domain/entities/transfer.entity';

@Injectable()
export class InMemoryTransferRepository implements TransferRepository {
  private transfers: Transfer[] = [];

  constructor() {
    // Datos de prueba
    this.seedData();
  }

  async save(transfer: Transfer): Promise<void> {
    this.transfers.push(transfer);
    return await Promise.resolve();
  }

  async findByCompanyId(companyId: string): Promise<Transfer[]> {
    const result = this.transfers.filter(
      (transfer) => transfer.companyId === companyId,
    );
    return await Promise.resolve(result);
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Transfer[]> {
    const result = this.transfers.filter(
      (transfer) => transfer.date >= startDate && transfer.date <= endDate,
    );
    return await Promise.resolve(result);
  }

  async findAll(): Promise<Transfer[]> {
    const result = [...this.transfers];
    return await Promise.resolve(result);
  }

  private seedData(): void {
    const now = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    // Transferencias del último mes
    this.transfers.push(
      new Transfer(
        'trans_1',
        'comp_123',
        10000,
        new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        'Payment to supplier',
      ),
      new Transfer(
        'trans_2',
        'comp_456',
        25000,
        new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        'Service payment',
      ),
      new Transfer(
        'trans_3',
        'comp_789',
        50000,
        new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        'Equipment purchase',
      ),
    );

    // Transferencias más antiguas
    this.transfers.push(
      new Transfer(
        'trans_4',
        'comp_old',
        5000,
        new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
        'Old payment',
      ),
    );
  }
}
