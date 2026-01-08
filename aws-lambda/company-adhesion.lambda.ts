import {
  Handler,
  APIGatewayProxyEvent,
  APIGatewayProxyResult,
} from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

import { CompanyAdhesionRequest, ValidationResult } from './types/lambda.types';

/**
 * Lambda Function para procesar solicitudes de adhesión de empresas
 *
 * Esta función recibe solicitudes de adhesión, valida los datos y los almacena en DynamoDB.
 * Se integra con API Gateway para exponer el endpoint REST.
 */

/**
 * Valida los datos de la solicitud según el tipo de empresa
 */
function validateCompanyData(data: CompanyAdhesionRequest): ValidationResult {
  const errors: string[] = [];

  // Validaciones comunes
  if (!data.name || data.name.trim().length === 0) {
    errors.push('Company name is required');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }

  if (!data.type || !['PYME', 'CORPORATE'].includes(data.type)) {
    errors.push('Company type must be PYME or CORPORATE');
  }

  // Validaciones específicas por tipo
  if (data.type === 'PYME') {
    if (data.monthlyRevenue === undefined || data.monthlyRevenue === null) {
      errors.push('Monthly revenue is required for PyME companies');
    } else if (data.monthlyRevenue < 10000) {
      errors.push('PyME companies must have monthly revenue >= 10000');
    }
  }

  if (data.type === 'CORPORATE') {
    if (data.annualRevenue === undefined || data.annualRevenue === null) {
      errors.push('Annual revenue is required for Corporate companies');
    } else if (data.annualRevenue < 100000) {
      errors.push('Corporate companies must have annual revenue >= 100000');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Valida formato de email
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Guarda la empresa en DynamoDB
 */
async function saveCompanyToDynamoDB(
  companyData: CompanyAdhesionRequest,
): Promise<void> {
  const client = new DynamoDBClient({});
  const dynamoDB = DynamoDBDocumentClient.from(client);

  const item = {
    id: `comp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
    name: companyData.name,
    email: companyData.email,
    type: companyData.type,
    monthlyRevenue: companyData.monthlyRevenue ?? null,
    annualRevenue: companyData.annualRevenue ?? null,
    createdAt: new Date().toISOString(),
    status: 'ACTIVE',
  };

  const command = new PutCommand({
    TableName: process.env.COMPANIES_TABLE_NAME || 'Companies',
    Item: item,
  });

  await dynamoDB.send(command);
}

/**
 * Handler principal de la Lambda
 */
export const handler: Handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  console.log('Received event:', JSON.stringify(event, null, 2));

  try {
    // Parsear el body de la solicitud
    if (!event.body) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          error: 'Request body is required',
        }),
      };
    }

    const companyData = JSON.parse(event.body) as CompanyAdhesionRequest;

    // Validar los datos
    const validation = validateCompanyData(companyData);

    if (!validation.isValid) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({
          error: 'Validation failed',
          details: validation.errors,
        }),
      };
    }

    // Guardar en DynamoDB
    await saveCompanyToDynamoDB(companyData);

    // Respuesta exitosa
    return {
      statusCode: 201,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        message: 'Company adhesion registered successfully',
        company: {
          name: companyData.name,
          email: companyData.email,
          type: companyData.type,
        },
      }),
    };
  } catch (error) {
    console.error('Error processing request:', error);

    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
    };
  }
};
