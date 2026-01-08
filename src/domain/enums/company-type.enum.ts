export enum CompanyType {
  PYME = 'PYME',
  CORPORATE = 'CORPORATE',
}

export abstract class Company {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly type: CompanyType,
    public readonly registrationDate: Date,
  ) {}

  abstract validateAdhesion(): boolean;
  abstract getOperationLimits(): any;
}

export class PymeCompany extends Company {
  constructor(
    id: string,
    name: string,
    email: string,
    public readonly monthlyRevenue: number,
    registrationDate: Date = new Date(),
  ) {
    super(id, name, email, CompanyType.PYME, registrationDate);
  }

  validateAdhesion(): boolean {
    return this.monthlyRevenue <= 1000000; // Límite para PyME
  }

  getOperationLimits() {
    return { maxTransferAmount: 50000, maxMonthlyTransfers: 100 };
  }
}

export class CorporateCompany extends Company {
  constructor(
    id: string,
    name: string,
    email: string,
    public readonly annualRevenue: number,
    registrationDate: Date = new Date(),
  ) {
    super(id, name, email, CompanyType.CORPORATE, registrationDate);
  }

  validateAdhesion(): boolean {
    return this.annualRevenue > 1000000; // Límite para Corporativa
  }

  getOperationLimits() {
    return { maxTransferAmount: 1000000, maxMonthlyTransfers: 1000 };
  }
}
