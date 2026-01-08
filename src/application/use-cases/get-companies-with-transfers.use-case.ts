import { Injectable, Inject } from '@nestjs/common';
import type { CompanyRepository } from '../ports/company.repository';
import { Company } from '../../domain/entities/company.entity';

@Injectable()
export class GetCompaniesWithTransfersUseCase {
  constructor(
    @Inject('CompanyRepository')
    private readonly companyRepository: CompanyRepository,
  ) {}

  async execute(): Promise<Company[]> {
    return await this.companyRepository.findWithTransfersInLastMonth();
  }
}
