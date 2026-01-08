import { PymeCompany } from '../../../src/domain/entities/pyme-company.entity';

describe('PymeCompany', () => {
  describe('validateAdhesion', () => {
    it('should validate PyME with monthly revenue >= 10000', () => {
      const pyme = new PymeCompany(
        'comp_1',
        'PyME Valid',
        'valid@pyme.com',
        10000,
      );

      expect(pyme.validateAdhesion()).toBe(true);
    });

    it('should validate PyME with monthly revenue > 10000', () => {
      const pyme = new PymeCompany(
        'comp_1',
        'PyME Valid',
        'valid@pyme.com',
        15000,
      );

      expect(pyme.validateAdhesion()).toBe(true);
    });

    it('should invalidate PyME with monthly revenue < 10000', () => {
      const pyme = new PymeCompany(
        'comp_1',
        'PyME Invalid',
        'invalid@pyme.com',
        5000,
      );

      expect(pyme.validateAdhesion()).toBe(false);
    });

    it('should invalidate PyME with zero monthly revenue', () => {
      const pyme = new PymeCompany(
        'comp_1',
        'PyME Invalid',
        'invalid@pyme.com',
        0,
      );

      expect(pyme.validateAdhesion()).toBe(false);
    });
  });

  describe('processOperation', () => {
    it('should return operation details for PyME', () => {
      const pyme = new PymeCompany(
        'comp_1',
        'PyME Test',
        'test@pyme.com',
        15000,
      );

      const result = pyme.processOperation();

      expect(result).toBe('Processing PyME operation with simplified flow');
    });
  });

  describe('getters', () => {
    it('should return correct monthly revenue', () => {
      const pyme = new PymeCompany(
        'comp_1',
        'PyME Test',
        'test@pyme.com',
        15000,
      );

      expect(pyme.getMonthlyRevenue()).toBe(15000);
    });
  });
});
