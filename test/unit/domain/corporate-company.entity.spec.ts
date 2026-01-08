import { CorporateCompany } from '../../../src/domain/entities/corporate-company.entity';

describe('CorporateCompany', () => {
  describe('validateAdhesion', () => {
    it('should validate Corporate with annual revenue >= 100000', () => {
      const corporate = new CorporateCompany(
        'comp_1',
        'Corp Valid',
        'valid@corp.com',
        100000,
      );

      expect(corporate.validateAdhesion()).toBe(true);
    });

    it('should validate Corporate with annual revenue > 100000', () => {
      const corporate = new CorporateCompany(
        'comp_1',
        'Corp Valid',
        'valid@corp.com',
        500000,
      );

      expect(corporate.validateAdhesion()).toBe(true);
    });

    it('should invalidate Corporate with annual revenue < 100000', () => {
      const corporate = new CorporateCompany(
        'comp_1',
        'Corp Invalid',
        'invalid@corp.com',
        50000,
      );

      expect(corporate.validateAdhesion()).toBe(false);
    });

    it('should invalidate Corporate with zero annual revenue', () => {
      const corporate = new CorporateCompany(
        'comp_1',
        'Corp Invalid',
        'invalid@corp.com',
        0,
      );

      expect(corporate.validateAdhesion()).toBe(false);
    });
  });

  describe('processOperation', () => {
    it('should return operation details for Corporate', () => {
      const corporate = new CorporateCompany(
        'comp_1',
        'Corp Test',
        'test@corp.com',
        500000,
      );

      const result = corporate.processOperation();

      expect(result).toBe(
        'Processing Corporate operation with enhanced compliance',
      );
    });
  });

  describe('getters', () => {
    it('should return correct annual revenue', () => {
      const corporate = new CorporateCompany(
        'comp_1',
        'Corp Test',
        'test@corp.com',
        500000,
      );

      expect(corporate.getAnnualRevenue()).toBe(500000);
    });
  });
});
