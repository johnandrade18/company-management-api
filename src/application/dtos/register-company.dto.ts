import { CompanyType } from '../../domain/enums/company-type.enum';

export interface RegisterCompanyDto {
  name: string;
  email: string;
  type: CompanyType;
  monthlyRevenue?: number;
  annualRevenue?: number;
}
