import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DebtInstrument, insertDebtInstrumentSchema, apiResponseSchema, apiErrorSchema } from '../../../../packages/schemas/src/index';

// Mock data for prototype
const mockDebtInstruments: DebtInstrument[] = [
  {
    id: '1',
    isin: 'US123456789',
    currency: 'USD',
    coupon: '4.250',
    maturityDate: new Date('2029-06-15'),
    principalAmount: '500000000',
    issuerEntity: 'Example Corp',
    instrumentType: 'Corporate Bond',
  },
  {
    id: '2',
    isin: 'US987654321',
    currency: 'USD',
    coupon: '3.750',
    maturityDate: new Date('2027-12-01'),
    principalAmount: '750000000',
    issuerEntity: 'Example Corp',
    instrumentType: 'Senior Note',
  },
];

const responseSchema = apiResponseSchema(z.array(z.object({
  id: z.string(),
  isin: z.string(),
  currency: z.string(),
  coupon: z.string(),
  maturityDate: z.date(),
  principalAmount: z.string(),
  issuerEntity: z.string(),
  instrumentType: z.string(),
})));

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const data = responseSchema.parse({
      data: mockDebtInstruments,
      success: true,
    });
    
    return NextResponse.json(data.data);
  } catch (error) {
    const errorResponse = apiErrorSchema.parse({
      error: 'Failed to fetch debt instruments',
      success: false,
    });
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = insertDebtInstrumentSchema.parse(body);
    
    // In a real app, save to database
    const newInstrument: DebtInstrument = {
      id: Math.random().toString(36).substr(2, 9),
      ...validatedData,
    };
    
    const response = apiResponseSchema(z.object({
      id: z.string(),
      isin: z.string(),
      currency: z.string(),
      coupon: z.string(),
      maturityDate: z.date(),
      principalAmount: z.string(),
      issuerEntity: z.string(),
      instrumentType: z.string(),
    })).parse({
      data: newInstrument,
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