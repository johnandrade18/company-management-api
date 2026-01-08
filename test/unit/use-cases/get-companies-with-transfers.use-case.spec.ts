import { Test, TestingModule } from '@nestjs/testing';
import { GetCompaniesWithTransfersUseCase } from '../../../src/application/use-cases/get-companies-with-transfers.use-case';
import { CompanyRepository } from '../../../src/application/ports/company.repository';
import { PymeCompany } from '../../../src/domain/entities/pyme-company.entity';

describe('GetCompaniesWithTransfersUseCase', () => {
  let useCase: GetCompaniesWithTransfersUseCase;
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
        GetCompaniesWithTransfersUseCase,
        {
          provide: 'CompanyRepository',
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetCompaniesWithTransfersUseCase>(
      GetCompaniesWithTransfersUseCase,
    );
  });

  describe('execute', () => {
    it('should return companies with transfers in last month', async () => {
      const mockCompanies = [
        new PymeCompany('comp_1', 'PyME 1', 'pyme1@example.com', 15000),
        new PymeCompany('comp_2', 'PyME 2', 'pyme2@example.com', 20000),
      ];

      mockRepository.findWithTransfersInLastMonth.mockResolvedValue(
        mockCompanies,
      );

      const result = await useCase.execute();

      expect(result).toEqual(mockCompanies);
      expect(result).toHaveLength(2);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(mockRepository.findWithTransfersInLastMonth).toHaveBeenCalledTimes(
        1,
      );
    });

    it('should return empty array when no companies have transfers', async () => {
      mockRepository.findWithTransfersInLastMonth.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
      // eslint-disable-next-line @typescript-eslint/unbound-method
      expect(mockRepository.findWithTransfersInLastMonth).toHaveBeenCalledTimes(
        1,
      );
    });

    it('should handle repository errors', async () => {
      mockRepository.findWithTransfersInLastMonth.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(useCase.execute()).rejects.toThrow('Database error');
    });
  });
});
