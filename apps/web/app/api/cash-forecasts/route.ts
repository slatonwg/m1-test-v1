import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { CashForecast, insertCashForecastSchema, apiResponseSchema, apiErrorSchema, cashForecastQuerySchema } from '../../../../packages/schemas/src/index';

// Mock data for prototype
const mockCashForecasts: CashForecast[] = [
  {
    id: '1',
    week: 1,
    forecastDate: new Date('2025-08-16'),
    projectedCash: '2500000000',
    scenario: 'Base',
    confidence: '0.85',
  },
  {
    id: '2',
    week: 2,
    forecastDate: new Date('2025-08-23'),
    projectedCash: '2650000000',
    scenario: 'Base',
    confidence: '0.80',
  },
  {
    id: '3',
    week: 3,
    forecastDate: new Date('2025-08-30'),
    projectedCash: '2400000000',
    scenario: 'Base',
    confidence: '0.75',
  },
];

const responseSchema = apiResponseSchema(z.array(z.object({
  id: z.string(),
  week: z.number(),
  forecastDate: z.date(),
  projectedCash: z.string(),
  scenario: z.string(),
  confidence: z.string().nullable(),
})));

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = cashForecastQuerySchema.parse({
      scenario: searchParams.get('scenario'),
    });
    
    let filteredForecasts = mockCashForecasts;
    if (queryParams.scenario) {
      filteredForecasts = mockCashForecasts.filter(f => f.scenario === queryParams.scenario);
    }
    
    const data = responseSchema.parse({
      data: filteredForecasts,
      success: true,
    });
    
    return NextResponse.json(data.data);
  } catch (error) {
    const errorResponse = apiErrorSchema.parse({
      error: 'Failed to fetch cash forecasts',
      success: false,
    });
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = insertCashForecastSchema.parse(body);
    
    // In a real app, save to database
    const newForecast: CashForecast = {
      id: Math.random().toString(36).substr(2, 9),
      ...validatedData,
    };
    
    const response = apiResponseSchema(z.object({
      id: z.string(),
      week: z.number(),
      forecastDate: z.date(),
      projectedCash: z.string(),
      scenario: z.string(),
      confidence: z.string().nullable(),
    })).parse({
      data: newForecast,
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