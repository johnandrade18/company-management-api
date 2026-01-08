export interface CompanyAdhesionRequest {
  name: string;
  email: string;
  type: 'PYME' | 'CORPORATE';
  monthlyRevenue?: number;
  annualRevenue?: number;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
