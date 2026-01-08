export class Transfer {
  constructor(
    public readonly id: string,
    public readonly companyId: string,
    public readonly amount: number,
    public readonly date: Date,
    public readonly description: string,
  ) {}
}
