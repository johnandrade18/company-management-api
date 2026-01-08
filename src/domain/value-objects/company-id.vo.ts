export class CompanyId {
  constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('Company ID cannot be empty');
    }
  }

  getValue(): string {
    return this.value;
  }

  equals(other: CompanyId): boolean {
    return this.value === other.value;
  }
}
