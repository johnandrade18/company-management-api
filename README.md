# Company Management API

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Arquitectura del Proyecto](#-arquitectura-del-proyecto)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Ejecución](#-ejecución)
- [Endpoints de la API](#-endpoints-de-la-api)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Testing](#-testing)
- [AWS Lambda](#-aws-lambda)
- [Scripts Disponibles](#-scripts-disponibles)

---

## 🚀 Características

### Funcionalidades Implementadas

✅ **Base de Datos PostgreSQL con TypeORM**

- Conexión a base de datos relacional PostgreSQL
- ORM TypeORM para gestión de entidades
- Migraciones automáticas en desarrollo
- Entities: Companies, Transfers, Users

✅ **Autenticación y Autorización**

- Autenticación JWT (JSON Web Tokens)
- Sistema de roles (admin, user)
- Guards de autenticación y autorización
- Estrategia Passport JWT
- Encriptación de contraseñas con bcrypt

✅ **Paginación**

- Paginación en endpoints de consulta
- Parámetros configurables: `page` y `limit`
- Metadata de paginación (total de páginas, registros, etc.)

✅ **Rate Limiting**

- Protección contra abuso de API
- Throttler configurable por endpoint
- Límites personalizados (5 requests/minuto en registro de empresas)

✅ **Logs Estructurados**

- Winston Logger integrado
- Logs a archivo y consola
- Niveles de log configurables (error, warn, info, debug)
- Contexto de operaciones y errores

✅ **Documentación Swagger/OpenAPI**

- Documentación interactiva en `/api/docs`
- Schemas y ejemplos de request/response
- Autenticación Bearer token integrada
- Descripciones detalladas de endpoints

✅ **Validación de Datos**

- Validación automática con class-validator
- DTOs tipados con TypeScript
- Transformación de datos con class-transformer

✅ **Clean Architecture**

- Separación en capas: Domain, Application, Infrastructure
- Inversión de dependencias
- Testeable y mantenible

---

## 🛠️ Tecnologías

### Backend Framework

- **NestJS 11.0.1** - Framework Node.js progresivo para aplicaciones server-side
- **TypeScript 5+** - Superset de JavaScript con tipado estático

### Base de Datos

- **PostgreSQL 12+** - Base de datos relacional
- **TypeORM 0.3.28** - ORM para TypeScript y JavaScript
- **Docker & Docker Compose** - Contenedorización de PostgreSQL

### Autenticación & Seguridad

- **@nestjs/jwt** - Manejo de tokens JWT
- **@nestjs/passport** - Integración de Passport.js
- **passport-jwt** - Estrategia JWT para Passport
- **bcrypt 6.0.0** - Hashing de contraseñas

### Validación & Transformación

- **class-validator 0.14.3** - Validación basada en decoradores
- **class-transformer 0.5.1** - Transformación de objetos planos a clases

### Documentación

- **@nestjs/swagger 11.2.4** - Generación automática de documentación OpenAPI 3.0

### Logging

- **winston 3.19.0** - Logger universal
- **nest-winston 1.10.2** - Integración de Winston con NestJS

### Rate Limiting

- **@nestjs/throttler 6.5.0** - Rate limiting y throttling

### AWS Integration

- **@aws-sdk/client-dynamodb** - Cliente DynamoDB para AWS SDK v3
- **@aws-sdk/lib-dynamodb** - Utilidades de alto nivel para DynamoDB
- **aws-sdk 2.x** - AWS SDK v2 (legacy Lambda support)

### Testing

- **Jest** - Framework de testing
- **Supertest** - Testing de APIs HTTP

---

## 🏗️ Arquitectura del Proyecto

El proyecto sigue **Clean Architecture** (Arquitectura Hexagonal), separando la lógica en capas independientes:

```
┌─────────────────────────────────────────────────┐
│           Infrastructure Layer                  │
│  (Controllers, Database, Auth, DTOs)            │
│                                                 │
│  ┌───────────────────────────────────────────┐  │
│  │        Application Layer                  │  │
│  │  (Use Cases, DTOs, Repository Ports)      │  │
│  │                                           │  │
│  │  ┌─────────────────────────────────────┐  │  │
│  │  │       Domain Layer                  │  │  │
│  │  │  (Entities, Value Objects, Enums)   │  │  │
│  │  └─────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### Capas

#### 1. **Domain Layer (Capa de Dominio)**

Contiene la lógica de negocio pura, independiente de frameworks:

- **Entities**: `Company`, `PymeCompany`, `CorporateCompany`
- **Value Objects**: `CompanyId`
- **Enums**: `CompanyType` (PYME, CORPORATE)
- **Reglas de negocio**:
  - PYME requiere facturación mensual ≥ 10,000
  - CORPORATE requiere facturación anual ≥ 100,000

#### 2. **Application Layer (Capa de Aplicación)**

Orquesta la lógica de negocio:

- **Use Cases**:
  - `RegisterCompanyUseCase`: Registra empresas validando adhesión
  - `GetCompaniesWithTransfersUseCase`: Obtiene empresas con transferencias del último mes
- **Ports (Interfaces)**:
  - `CompanyRepository`
  - `TransferRepository`
- **DTOs**: `RegisterCompanyDto`

#### 3. **Infrastructure Layer (Capa de Infraestructura)**

Implementa detalles técnicos y conexiones externas:

- **Controllers**: Endpoints REST (CompanyController, AuthController)
- **Adapters**: Implementaciones de repositorios
  - `TypeOrmCompanyRepository`
  - `TypeOrmTransferRepository`
- **Database**: Entidades de TypeORM, configuración
- **Auth**: JWT Strategy, Guards, Decorators
- **DTOs**: DTOs de infraestructura con validación
- **Logger**: Winston Logger Service

---

## 📦 Requisitos Previos

- **Node.js** 18+ y npm
- **PostgreSQL** 12+ (o Docker)
- **Git**
- **(Opcional) Docker & Docker Compose** - Para PostgreSQL containerizado

---

## 🔧 Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd company-management-api
```

### 2. Instalar dependencias

```bash
npm install
```

Si falta alguna dependencia, instalarlas manualmente:

```bash
npm install --save @nestjs/typeorm typeorm pg @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt @nestjs/swagger @nestjs/throttler winston nest-winston bcrypt class-validator class-transformer
npm install --save-dev @types/passport-jwt @types/bcrypt
```

---

## ⚙️ Configuración

### 1. Configurar Base de Datos PostgreSQL

#### PostgreSQL Local

1. Instala PostgreSQL desde https://www.postgresql.org/download/

2. Crea la base de datos:

```bash
psql -U postgres
CREATE DATABASE company_management;
\q
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=company_management

# JWT
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=1d

# Application
PORT=3000
NODE_ENV=development
```

**⚠️ IMPORTANTE**: En producción, cambia `JWT_SECRET` por una clave segura.

### 3. Verificar Configuración

TypeORM creará automáticamente las tablas al iniciar la aplicación (con `synchronize: true` en desarrollo).

---

## 🚀 Ejecución

### Modo Desarrollo (con auto-reload)

```bash
npm run start:dev
```

La API estará disponible en: **http://localhost:3000**

### Modo Producción

```bash
# Compilar
npm run build

# Ejecutar
npm run start:prod
```

### Acceder a Swagger

Documentación interactiva: **http://localhost:3000/api/docs**

---

npm run start:prod

````

## 📚 Documentación

### API Documentation
- **Swagger UI**: http://localhost:3000/api/docs

## 🔐 Autenticación

La API usa JWT para autenticación. Para acceder a los endpoints protegidos:

1. Registrar un usuario: `POST /auth/register`
2. Iniciar sesión: `POST /auth/login`
3. Usar el token en headers: `Authorization: Bearer <token>`

Ejemplo:
```bash
# 1. Registrarse
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "name": "John Doe"
  }'

# 2. Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'

# 3. Usar el token
curl -X GET http://localhost:3000/companies/transfers/last-month \
  -H "Authorization: Bearer <tu_token>"
````

## 📦 Endpoints Principales

### Autenticación

- `POST /auth/register` - Registrar usuario
- `POST /auth/login` - Iniciar sesión

### Empresas (Requiere autenticación)

- `POST /companies/register` - Registrar empresa
- `GET /companies/transfers/last-month` - Listar empresas con transferencias (con paginación)

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Test en modo watch
npm run test:watch
```

## 📁 Estructura del Proyecto

```
src/
├── domain/                 # Entidades de negocio
│   ├── entities/          # Company, Transfer, etc.
│   ├── enums/             # CompanyType
│   └── value-objects/     # CompanyId
├── application/            # Casos de uso
│   ├── ports/             # Interfaces (repositorios)
│   └── use-cases/         # Lógica de aplicación
└── infrastructure/         # Adaptadores
    ├── adapters/          # Implementaciones de repositorios
    ├── auth/              # Autenticación JWT
    ├── controllers/       # REST Controllers
    ├── database/          # Entidades TypeORM
    ├── dtos/              # Data Transfer Objects
    └── logger/            # Winston logger
```

## 🔧 Scripts Disponibles

```bash
npm run start          # Iniciar en modo producción
npm run start:dev      # Iniciar en modo desarrollo (watch)
npm run start:debug    # Iniciar con debugger
npm run build          # Compilar proyecto
npm run test           # Ejecutar tests
npm run test:e2e       # Tests end-to-end
npm run lint           # Linter
npm run format         # Formatear código con Prettier
```

## 🌍 Variables de Entorno

Ver `.env.example` para todas las variables disponibles.

Principales:

- `DATABASE_HOST` - Host de PostgreSQL
- `DATABASE_PORT` - Puerto de PostgreSQL
- `DATABASE_USER` - Usuario de base de datos
- `DATABASE_PASSWORD` - Contraseña
- `DATABASE_NAME` - Nombre de la base de datos
- `JWT_SECRET` - Secreto para JWT
- `JWT_EXPIRATION` - Tiempo de expiración (ej: 1h)
- `PORT` - Puerto de la API (default: 3000)
- `THROTTLE_TTL` - TTL para rate limiting
- `THROTTLE_LIMIT` - Límite de requests

## 📊 Logs

Los logs se guardan en el directorio `logs/`:

- `error.log` - Solo errores
- `combined.log` - Todos los logs

Formato JSON estructurado para facilitar análisis y monitoreo.

## 🏗️ Arquitectura

El proyecto sigue **Clean Architecture**:

- **Domain Layer**: Lógica de negocio pura, independiente de frameworks
- **Application Layer**: Casos de uso y puertos (interfaces)
- **Infrastructure Layer**: Implementaciones concretas (DB, APIs, etc.)

Beneficios:

- ✅ Testeable
- ✅ Independiente de frameworks
- ✅ Independiente de la UI
- ✅ Independiente de la base de datos
- ✅ Fácil de mantener y escalar

## 🔒 Seguridad

- ✅ JWT para autenticación
- ✅ Bcrypt para hash de contraseñas
- ✅ Rate limiting para prevenir abuso
- ✅ Validación de inputs con class-validator
- ✅ CORS configurado
- ✅ Guards para roles y autenticación

## 👥 Autor

John Andrade
