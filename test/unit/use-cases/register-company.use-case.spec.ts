import { Test, TestingModule } from '@nestjs/testing';
import { RegisterCompanyUseCase } from '../../../src/application/use-cases/register-company.use-case';
import { CompanyRepository } from '../../../src/application/ports/company.repository';
import { CompanyType } from '../../../src/domain/enums/company-type.enum';

describe('RegisterCompanyUseCase', () => {
  let useCase: RegisterCompanyUseCase;
  let mockRepository: jest.Mocked<CompanyRepository>;

  beforeEach(async () => {
    mockRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      findWithTransfersInLastMonth: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterCompanyUseCase,
        {
          provide: 'CompanyRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<RegisterCompanyUseCase>(RegisterCompanyUseCase);
  });

  describe('execute - PyME Company', () => {
    it('should register a valid PyME company', async () => {
      const pymeData = {
        name: 'Mi PyME',
        email: 'pyme@example.com',
        type: CompanyType.PYME,
        monthlyRevenue: 15000,
      };

      const result = await useCase.execute(pymeData);

      expect(result).toBeDefined();
      expect(result.name).toBe('Mi PyME');
      expect(result.email).toBe('pyme@example.com');
      expect(mockRepository.save.mock.calls.length).toBe(1);
      const savedCall = mockRepository.save.mock.calls[0][0];
      expect(savedCall).toMatchObject({
        name: 'Mi PyME',
        email: 'pyme@example.com',
      });
    });

    it('should throw error if monthly revenue is missing for PyME', async () => {
      const invalidData = {
        name: 'Mi PyME',
        email: 'pyme@example.com',
        type: CompanyType.PYME,
      };

      await expect(useCase.execute(invalidData as any)).rejects.toThrow(
        'Monthly revenue is required for PyME companies',
      );
    });

    it('should throw error if PyME does not meet adhesion requirements', async () => {
      const invalidPymeData = {
        name: 'PyME Invalid',
        email: 'invalid@example.com',
        type: CompanyType.PYME,
        monthlyRevenue: 5000, // Menos del mínimo requerido
      };

      await expect(useCase.execute(invalidPymeData)).rejects.toThrow(
        'Company does not meet adhesion requirements',
      );
    });
  });

  describe('execute - Corporate Company', () => {
    it('should register a valid Corporate company', async () => {
      const corporateData = {
        name: 'Corp Inc',
        email: 'corp@example.com',
        type: CompanyType.CORPORATE,
        annualRevenue: 500000,
      };

      const result = await useCase.execute(corporateData);

      expect(result).toBeDefined();
      expect(result.name).toBe('Corp Inc');
      expect(result.email).toBe('corp@example.com');
      expect(mockRepository.save.mock.calls.length).toBe(1);
    });

    it('should throw error if annual revenue is missing for Corporate', async () => {
      const invalidData = {
        name: 'Corp Inc',
        email: 'corp@example.com',
        type: CompanyType.CORPORATE,
      };

      await expect(useCase.execute(invalidData as any)).rejects.toThrow(
        'Annual revenue is required for Corporate companies',
      );
    });

    it('should throw error if Corporate does not meet adhesion requirements', async () => {
      const invalidCorporateData = {
        name: 'Corp Invalid',
        email: 'invalid@example.com',
        type: CompanyType.CORPORATE,
        annualRevenue: 50000, // Menos del mínimo requerido
      };

      await expect(useCase.execute(invalidCorporateData)).rejects.toThrow(
        'Company does not meet adhesion requirements',
      );
    });
  });

  describe('execute - Invalid Type', () => {
    it('should throw error for invalid company type', async () => {
      const invalidData = {
        name: 'Invalid Company',
        email: 'invalid@example.com',
        type: 'UNKNOWN' as CompanyType,
      };

      await expect(useCase.execute(invalidData)).rejects.toThrow(
        'Invalid company type',
      );
    });
  });
});
