import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyRepository } from '../../application/ports/company.repository';
import { Company } from '../../domain/entities/company.entity';
import { PymeCompany } from '../../domain/entities/pyme-company.entity';
import { CorporateCompany } from '../../domain/entities/corporate-company.entity';
import { CompanyEntity } from '../database/entities/company.entity';
import { CompanyType } from '../../domain/enums/company-type.enum';

@Injectable()
export class TypeOrmCompanyRepository implements CompanyRepository {
  constructor(
    @InjectRepository(CompanyEntity)
    private readonly companyRepository: Repository<CompanyEntity>,
  ) {}

  async save(company: Company): Promise<void> {
    const entity = this.toEntity(company);
    await this.companyRepository.save(entity);
  }

  async findById(id: string): Promise<Company | null> {
    const entity = await this.companyRepository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<Company[]> {
    const entities = await this.companyRepository.find();
    return entities.map((entity) => this.toDomain(entity));
  }

  async findWithTransfersInLastMonth(): Promise<Company[]> {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const entities = await this.companyRepository
      .createQueryBuilder('company')
      .innerJoin('transfers', 'transfer', 'transfer.companyId = company.id')
      .where('transfer.createdAt > :date', { date: oneMonthAgo })
      .groupBy('company.id')
      .getMany();

    return entities.map((entity) => this.toDomain(entity));
  }

  private toEntity(company: Company): CompanyEntity {
    const entity = new CompanyEntity();
    entity.id = company.id;
    entity.name = company.name;
    entity.email = company.email;
    entity.status = 'ACTIVE';

    if (company instanceof PymeCompany) {
      entity.type = CompanyType.PYME;
      entity.monthlyRevenue = company.getMonthlyRevenue();
      entity.annualRevenue = null;
    } else if (company instanceof CorporateCompany) {
      entity.type = CompanyType.CORPORATE;
      entity.annualRevenue = company.getAnnualRevenue();
      entity.monthlyRevenue = null;
    }

    return entity;
  }

  private toDomain(entity: CompanyEntity): Company {
    if (entity.type === CompanyType.PYME && entity.monthlyRevenue) {
      return new PymeCompany(
        entity.id,
        entity.name,
        entity.email,
        entity.monthlyRevenue,
      );
    } else if (entity.type === CompanyType.CORPORATE && entity.annualRevenue) {
      return new CorporateCompany(
        entity.id,
        entity.name,
        entity.email,
        entity.annualRevenue,
      );
    }

    throw new Error(`Unknown company type: ${entity.type}`);
  }
}
