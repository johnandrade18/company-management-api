import { Injectable } from '@nestjs/common';
import type { CompanyRepository } from '../../application/ports/company.repository';
import type { Company } from '../../domain/entities/company.entity';
import { Transfer } from '../../domain/entities/transfer.entity';
import { PymeCompany } from '../../domain/entities/pyme-company.entity';
import { CorporateCompany } from '../../domain/entities/corporate-company.entity';

@Injectable()
export class InMemoryCompanyRepository implements CompanyRepository {
  private companies: Company[] = [];
  private transfers: Transfer[] = [];

  constructor() {
    this.seedData();
  }

  async save(company: Company): Promise<void> {
    this.companies.push(company);
    return await Promise.resolve();
  }

  async findById(id: string): Promise<Company | null> {
    const result = this.companies.find((company) => company.id === id) || null;
    return await Promise.resolve(result);
  }

  async findAll(): Promise<Company[]> {
    const result = [...this.companies];
    return await Promise.resolve(result);
  }

  async findWithTransfersInLastMonth(): Promise<Company[]> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const companiesWithRecentTransfers = this.transfers
      .filter((transfer) => transfer.date >= oneMonthAgo)
      .map((transfer) => transfer.companyId);

    const uniqueCompanyIds = [...new Set(companiesWithRecentTransfers)];

    const result = this.companies.filter((company) =>
      uniqueCompanyIds.includes(company.id),
    );
    return await Promise.resolve(result);
  }

  private seedData(): void {
    // Empresas de prueba
    const pyme1 = new PymeCompany(
      'comp_123',
      'Tech Solutions PyME',
      'contact@techsolutions.com',
      800000,
    );
    const pyme2 = new PymeCompany(
      'comp_456',
      'Marketing Plus',
      'info@marketingplus.com',
      600000,
    );
    const corporate1 = new CorporateCompany(
      'comp_789',
      'Global Corp',
      'admin@globalcorp.com',
      5000000,
    );

    this.companies.push(pyme1, pyme2, corporate1);

    // Transferencias de prueba
    const now = new Date();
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
  }
}
