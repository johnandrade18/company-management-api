import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CompanyType } from '../../domain/enums/company-type.enum';

export class RegisterCompanyDto {
  @ApiProperty({
    description: 'Company name',
    example: 'Acme Corporation',
    minLength: 1,
    maxLength: 255,
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({
    description: 'Company email address',
    example: 'contact@acme.com',
    format: 'email',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Type of company',
    enum: CompanyType,
    example: CompanyType.PYME,
    enumName: 'CompanyType',
  })
  @IsEnum(CompanyType)
  type!: CompanyType;

  @ApiPropertyOptional({
    description:
      'Monthly revenue (required for PYME companies, must be >= 10000)',
    example: 25000,
    minimum: 0,
    type: Number,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  monthlyRevenue?: number;

  @ApiPropertyOptional({
    description:
      'Annual revenue (required for CORPORATE companies, must be >= 100000)',
    example: 500000,
    minimum: 0,
    type: Number,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  annualRevenue?: number;
}
