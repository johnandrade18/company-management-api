import { ApiProperty } from '@nestjs/swagger';
import { CompanyType } from '../../domain/enums/company-type.enum';

export class CompanyResponseDto {
  @ApiProperty({
    description: 'Company unique identifier',
    example: 'comp_1704672000_abc123xyz',
  })
  id!: string;

  @ApiProperty({
    description: 'Company name',
    example: 'Acme Corporation',
  })
  name!: string;

  @ApiProperty({
    description: 'Company email',
    example: 'contact@acme.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Company type',
    enum: CompanyType,
    example: CompanyType.PYME,
  })
  type!: CompanyType;

  @ApiProperty({
    description: 'Monthly revenue (only for PYME companies)',
    example: 25000,
    required: false,
  })
  monthlyRevenue?: number;

  @ApiProperty({
    description: 'Annual revenue (only for CORPORATE companies)',
    example: 500000,
    required: false,
  })
  annualRevenue?: number;
}

export class PaginationMetaDto {
  @ApiProperty({ description: 'Current page number', example: 1 })
  page!: number;

  @ApiProperty({ description: 'Items per page', example: 10 })
  limit!: number;

  @ApiProperty({ description: 'Total number of items', example: 45 })
  total!: number;

  @ApiProperty({ description: 'Total number of pages', example: 5 })
  totalPages!: number;
}

export class PaginatedCompanyResponseDto {
  @ApiProperty({
    description: 'Array of companies',
    type: [CompanyResponseDto],
  })
  data!: CompanyResponseDto[];

  @ApiProperty({
    description: 'Pagination metadata',
    type: PaginationMetaDto,
  })
  meta!: PaginationMetaDto;
}
