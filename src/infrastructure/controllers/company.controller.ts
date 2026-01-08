import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RegisterCompanyUseCase } from '../../application/use-cases/register-company.use-case';
import { GetCompaniesWithTransfersUseCase } from '../../application/use-cases/get-companies-with-transfers.use-case';
import {
  RegisterCompanyDto,
  PaginationDto,
  PaginatedResponse,
  CompanyResponseDto,
  PaginatedCompanyResponseDto,
} from '../dtos';
import type { Company } from '../../domain/entities/company.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('companies')
@Controller('companies')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CompanyController {
  private readonly logger = new Logger(CompanyController.name);

  constructor(
    private readonly registerCompanyUseCase: RegisterCompanyUseCase,
    private readonly getCompaniesWithTransfersUseCase: GetCompaniesWithTransfersUseCase,
  ) {}

  @Post('register')
  @Roles('admin', 'user')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'Register a new company',
    description:
      'Register a PYME or CORPORATE company. PYME requires monthlyRevenue >= 10000. CORPORATE requires annualRevenue >= 100000.',
  })
  @ApiBody({
    type: RegisterCompanyDto,
    examples: {
      pyme: {
        summary: 'PYME Company Example',
        description: 'Example of registering a PYME company',
        value: {
          name: 'Tech Solutions PyME',
          email: 'contact@techsolutions.com',
          type: 'PYME',
          monthlyRevenue: 25000,
        },
      },
      corporate: {
        summary: 'Corporate Company Example',
        description: 'Example of registering a corporate company',
        value: {
          name: 'Global Enterprises Corp',
          email: 'info@globalenterprises.com',
          type: 'CORPORATE',
          annualRevenue: 500000,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Company registered successfully',
    type: CompanyResponseDto,
    schema: {
      example: {
        id: 'comp_1704672000_abc123xyz',
        name: 'Tech Solutions PyME',
        email: 'contact@techsolutions.com',
        type: 'PYME',
        monthlyRevenue: 25000,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data or company does not meet adhesion requirements',
    schema: {
      example: {
        statusCode: 400,
        message: 'Company does not meet adhesion requirements',
        error: 'Bad Request',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    },
  })
  @ApiResponse({
    status: 429,
    description:
      'Too many requests - Rate limit exceeded (5 requests per minute)',
    schema: {
      example: {
        statusCode: 429,
        message: 'ThrottlerException: Too Many Requests',
      },
    },
  })
  async registerCompany(
    @Body() companyData: RegisterCompanyDto,
  ): Promise<Company> {
    this.logger.log(`Registering company: ${companyData.name}`);
    try {
      const company = await this.registerCompanyUseCase.execute(companyData);
      this.logger.log(`Company registered successfully: ${company.id}`);
      return company;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Error registering company: ${errorMessage}`);
      throw error;
    }
  }

  @Get('transfers/last-month')
  @Roles('admin', 'user')
  @ApiOperation({
    summary: 'Get companies with transfers in the last month',
    description:
      'Retrieve a paginated list of companies that have made transfers in the last 30 days',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'List of companies with transfers (paginated)',
    type: PaginatedCompanyResponseDto,
    schema: {
      example: {
        data: [
          {
            id: 'comp_1704672000_abc123xyz',
            name: 'Tech Solutions PyME',
            email: 'contact@techsolutions.com',
            type: 'PYME',
            monthlyRevenue: 25000,
          },
          {
            id: 'comp_1704672100_def456uvw',
            name: 'Global Enterprises Corp',
            email: 'info@globalenterprises.com',
            type: 'CORPORATE',
            annualRevenue: 500000,
          },
        ],
        meta: {
          page: 1,
          limit: 10,
          total: 45,
          totalPages: 5,
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token',
    schema: {
      example: {
        statusCode: 401,
        message: 'Unauthorized',
      },
    },
  })
  async getCompaniesWithTransfers(
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponse<Company>> {
    this.logger.log('Fetching companies with transfers in last month');
    try {
      const allCompanies =
        await this.getCompaniesWithTransfersUseCase.execute();

      const page = paginationDto.page || 1;
      const limit = paginationDto.limit || 10;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;

      const paginatedData = allCompanies.slice(startIndex, endIndex);

      this.logger.log(
        `Retrieved ${paginatedData.length} companies (page ${page})`,
      );

      return new PaginatedResponse(
        paginatedData,
        allCompanies.length,
        page,
        limit,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Error fetching companies: ${errorMessage}`);
      throw error;
    }
  }
}
