import { Company } from './company.entity';
import { CompanyType } from '../enums/company-type.enum';

export class PymeCompany extends Company {
  constructor(
    id: string,
    name: string,
    email: string,
    private readonly monthlyRevenue: number,
  ) {
    super(id, name, email, CompanyType.PYME);
  }

  validateAdhesion(): boolean {
    // PyME debe tener facturación mensual >= 10000
    return this.monthlyRevenue >= 10000;
  }

  processOperation(): string {
    return 'Processing PyME operation with simplified flow';
  }

  getMonthlyRevenue(): number {
    return this.monthlyRevenue;
  }
}
