import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { CompanyController } from './infrastructure/controllers/company.controller';
import { RegisterCompanyUseCase } from './application/use-cases/register-company.use-case';
import { GetCompaniesWithTransfersUseCase } from './application/use-cases/get-companies-with-transfers.use-case';
import { TypeOrmCompanyRepository } from './infrastructure/adapters/typeorm-company.repository';
import { TypeOrmTransferRepository } from './infrastructure/adapters/typeorm-transfer.repository';
import { CompanyEntity } from './infrastructure/database/entities/company.entity';
import { TransferEntity } from './infrastructure/database/entities/transfer.entity';
import { AuthModule } from './infrastructure/auth/auth.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST'),
        port: configService.get('DATABASE_PORT'),
        username: configService.get('DATABASE_USER'),
        password: configService.get('DATABASE_PASSWORD'),
        database: configService.get('DATABASE_NAME'),
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    TypeOrmModule.forFeature([CompanyEntity, TransferEntity]),

    // Rate Limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get('THROTTLE_TTL') || 60,
          limit: configService.get('THROTTLE_LIMIT') || 10,
        },
      ],
      inject: [ConfigService],
    }),

    // Authentication
    AuthModule,
  ],
  controllers: [CompanyController],
  providers: [
    // Use Cases
    RegisterCompanyUseCase,
    GetCompaniesWithTransfersUseCase,
    // Repositories
    {
      provide: 'CompanyRepository',
      useClass: TypeOrmCompanyRepository,
    },
    {
      provide: 'TransferRepository',
      useClass: TypeOrmTransferRepository,
    },
  ],
})
export class AppModule {}
