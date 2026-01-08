import { CompanyType } from '../enums/company-type.enum';

export abstract class Company {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly type: CompanyType,
  ) {}

  // Método abstracto que cada tipo de empresa debe implementar
  abstract validateAdhesion(): boolean;

  // Método abstracto para procesar operaciones específicas
  abstract processOperation(): string;
}
