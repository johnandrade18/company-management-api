import { Injectable, Inject } from '@nestjs/common';
import type { CompanyRepository } from '../ports/company.repository';
import { Company } from '../../domain/entities/company.entity';
import { PymeCompany } from '../../domain/entities/pyme-company.entity';
import { CorporateCompany } from '../../domain/entities/corporate-company.entity';
import { CompanyType } from '../../domain/enums/company-type.enum';
import { RegisterCompanyDto } from '../dtos/register-company.dto';

export type { RegisterCompanyDto };

@Injectable()
export class RegisterCompanyUseCase {
  constructor(
    @Inject('CompanyRepository')
    private readonly companyRepository: CompanyRepository,
  ) {}

  async execute(companyData: RegisterCompanyDto): Promise<Company> {
    const company = this.createCompany(companyData);

    if (!company.validateAdhesion()) {
      throw new Error('Company does not meet adhesion requirements');
    }

    await this.companyRepository.save(company);
    return company;
  }

  private createCompany(data: RegisterCompanyDto): Company {
    const id = this.generateId();

    if (data.type === CompanyType.PYME) {
      if (!data.monthlyRevenue) {
        throw new Error('Monthly revenue is required for PyME companies');
      }
      return new PymeCompany(id, data.name, data.email, data.monthlyRevenue);
    } else if (data.type === CompanyType.CORPORATE) {
      if (!data.annualRevenue) {
        throw new Error('Annual revenue is required for Corporate companies');
      }
      return new CorporateCompany(
        id,
        data.name,
        data.email,
        data.annualRevenue,
      );
    } else {
      throw new Error('Invalid company type');
    }
  }

  private generateId(): string {
    return 'comp_' + Math.random().toString(36).substr(2, 9);
  }
}
