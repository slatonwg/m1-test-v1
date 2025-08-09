import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { FxRate, insertFxRateSchema, apiResponseSchema, apiErrorSchema } from '../../../../packages/schemas/src/index';

// Mock data for prototype
const mockFxRates: FxRate[] = [
  {
    id: '1',
    currencyPair: 'EUR/USD',
    spotRate: '1.0842',
    change: '0.0032',
    changePercent: '0.30',
    tenor: 'SPOT',
    forwardRate: null,
    updatedAt: new Date(),
  },
  {
    id: '2',
    currencyPair: 'GBP/USD',
    spotRate: '1.2654',
    change: '-0.0045',
    changePercent: '-0.35',
    tenor: 'SPOT',
    forwardRate: null,
    updatedAt: new Date(),
  },
  {
    id: '3',
    currencyPair: 'USD/JPY',
    spotRate: '149.85',
    change: '0.42',
    changePercent: '0.28',
    tenor: 'SPOT',
    forwardRate: null,
    updatedAt: new Date(),
  },
];

const responseSchema = apiResponseSchema(z.array(z.object({
  id: z.string(),
  currencyPair: z.string(),
  spotRate: z.string(),
  change: z.string(),
  changePercent: z.string(),
  tenor: z.string().nullable(),
  forwardRate: z.string().nullable(),
  updatedAt: z.date(),
})));

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const data = responseSchema.parse({
      data: mockFxRates,
      success: true,
    });
    
    return NextResponse.json(data.data);
  } catch (error) {
    const errorResponse = apiErrorSchema.parse({
      error: 'Failed to fetch FX rates',
      success: false,
    });
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = insertFxRateSchema.parse(body);
    
    // In a real app, save to database
    const newRate: FxRate = {
      id: Math.random().toString(36).substr(2, 9),
      ...validatedData,
      updatedAt: new Date(),
    };
    
    const response = apiResponseSchema(z.object({
      id: z.string(),
      currencyPair: z.string(),
      spotRate: z.string(),
      change: z.string(),
      changePercent: z.string(),
      tenor: z.string().nullable(),
      forwardRate: z.string().nullable(),
      updatedAt: z.date(),
    })).parse({
      data: newRate,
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