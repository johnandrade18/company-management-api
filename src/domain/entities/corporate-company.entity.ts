import { Company } from './company.entity';
import { CompanyType } from '../enums/company-type.enum';

export class CorporateCompany extends Company {
  constructor(
    id: string,
    name: string,
    email: string,
    private readonly annualRevenue: number,
  ) {
    super(id, name, email, CompanyType.CORPORATE);
  }

  validateAdhesion(): boolean {
    // Corporativa debe tener facturación anual >= 100000
    return this.annualRevenue >= 100000;
  }

  processOperation(): string {
    return 'Processing Corporate operation with enhanced compliance';
  }

  getAnnualRevenue(): number {
    return this.annualRevenue;
  }
}
