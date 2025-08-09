import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { CashPosition, insertCashPositionSchema, apiResponseSchema, apiErrorSchema } from '../../../../packages/schemas/src/index';

// Mock data for prototype
const mockCashPositions: CashPosition[] = [
  {
    id: '1',
    bank: 'JPMorgan Chase',
    currency: 'USD',
    balance: '2400000000',
    accountType: 'Operating',
    status: 'Active',
    updatedAt: new Date(),
  },
  {
    id: '2', 
    bank: 'Bank of America',
    currency: 'USD',
    balance: '1800000000',
    accountType: 'Sweep',
    status: 'Active',
    updatedAt: new Date(),
  },
  {
    id: '3',
    bank: 'Wells Fargo',
    currency: 'EUR',
    balance: '950000000',
    accountType: 'FX Trading',
    status: 'Active',
    updatedAt: new Date(),
  },
];

const responseSchema = apiResponseSchema(z.array(z.object({
  id: z.string(),
  bank: z.string(),
  currency: z.string(),
  balance: z.string(),
  accountType: z.string(),
  status: z.string(),
  updatedAt: z.date(),
})));

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const data = responseSchema.parse({
      data: mockCashPositions,
      success: true,
    });
    
    return NextResponse.json(data.data);
  } catch (error) {
    const errorResponse = apiErrorSchema.parse({
      error: 'Failed to fetch cash positions',
      success: false,
    });
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = insertCashPositionSchema.parse(body);
    
    // In a real app, save to database
    const newPosition: CashPosition = {
      id: Math.random().toString(36).substr(2, 9),
      ...validatedData,
      updatedAt: new Date(),
    };
    
    const response = apiResponseSchema(z.object({
      id: z.string(),
      bank: z.string(),
      currency: z.string(),
      balance: z.string(),
      accountType: z.string(),
      status: z.string(),
      updatedAt: z.date(),
    })).parse({
      data: newPosition,
      success: true,
    });
    
    return NextResponse.json(response.data, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorResponse = apiErrorSchema.parse({
        error: 'Invalid request data',
        success: false,
        details: error.flatten().fieldErrors,
      });
      return NextResponse.json(errorResponse, { status: 400 });
    }
    
    const errorResponse = apiErrorSchema.parse({
      error: 'Internal server error',
      success: false,
    });
    return NextResponse.json(errorResponse, { status: 500 });
  }
}