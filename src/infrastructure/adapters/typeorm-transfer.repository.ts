import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { TransferEntity } from '../database/entities/transfer.entity';
import { TransferRepository } from 'src/application/ports/transfer.repository';
import { Transfer } from 'src/domain/entities/transfer.entity';

@Injectable()
export class TypeOrmTransferRepository implements TransferRepository {
  constructor(
    @InjectRepository(TransferEntity)
    private readonly transferRepository: Repository<TransferEntity>,
  ) {}

  async save(transfer: Transfer): Promise<void> {
    const entity = this.toEntity(transfer);
    await this.transferRepository.save(entity);
  }

  async findByCompanyId(companyId: string): Promise<Transfer[]> {
    const entities = await this.transferRepository.find({
      where: { companyId },
      order: { createdAt: 'DESC' },
    });
    return entities.map((entity) => this.toDomain(entity));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Transfer[]> {
    const entities = await this.transferRepository.find({
      where: {
        createdAt: MoreThan(startDate),
      },
      order: { createdAt: 'DESC' },
    });
    return entities
      .filter((e) => e.createdAt <= endDate)
      .map((entity) => this.toDomain(entity));
  }

  async findAll(): Promise<Transfer[]> {
    const entities = await this.transferRepository.find({
      order: { createdAt: 'DESC' },
    });
    return entities.map((entity) => this.toDomain(entity));
  }

  private toEntity(transfer: Transfer): TransferEntity {
    const entity = new TransferEntity();
    entity.companyId = transfer.companyId;
    entity.amount = transfer.amount;
    entity.description = transfer.description;
    return entity;
  }

  private toDomain(entity: TransferEntity): Transfer {
    return new Transfer(
      entity.id,
      entity.companyId,
      entity.amount,
      entity.createdAt,
      entity.description,
    );
  }
}
