import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DailyCashFlow, insertDailyCashFlowSchema, apiResponseSchema, apiErrorSchema } from '../../../../packages/schemas/src/index';

// Mock data for prototype  
const mockDailyCashFlows: DailyCashFlow[] = [
  {
    id: '1',
    date: new Date('2025-08-09'),
    openingBalance: '2400000000',
    operatingInflows: '45000000',
    operatingOutflows: '38000000',
    investingInflows: '0',
    investingOutflows: '15000000',
    financingInflows: '0',
    financingOutflows: '12000000',
    endingBalance: '2380000000',
    currency: 'USD',
    notes: 'Regular operations',
  },
  {
    id: '2',
    date: new Date('2025-08-08'),
    openingBalance: '2350000000',
    operatingInflows: '52000000',
    operatingOutflows: '42000000',
    investingInflows: '5000000',
    investingOutflows: '8000000',
    financingInflows: '0',
    financingOutflows: '7000000',
    endingBalance: '2400000000',
    currency: 'USD',
    notes: 'Include dividend payment',
  },
];

const responseSchema = apiResponseSchema(z.array(z.object({
  id: z.string(),
  date: z.date(),
  openingBalance: z.string(),
  operatingInflows: z.string(),
  operatingOutflows: z.string(),
  investingInflows: z.string(),
  investingOutflows: z.string(),
  financingInflows: z.string(),
  financingOutflows: z.string(),
  endingBalance: z.string(),
  currency: z.string(),
  notes: z.string().nullable(),
})));

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const data = responseSchema.parse({
      data: mockDailyCashFlows,
      success: true,
    });
    
    return NextResponse.json(data.data);
  } catch (error) {
    const errorResponse = apiErrorSchema.parse({
      error: 'Failed to fetch daily cash flows',
      success: false,
    });
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const validatedData = insertDailyCashFlowSchema.parse(body);
    
    // In a real app, save to database
    const newFlow: DailyCashFlow = {
      id: Math.random().toString(36).substr(2, 9),
      ...validatedData,
    };
    
    const response = apiResponseSchema(z.object({
      id: z.string(),
      date: z.date(),
      openingBalance: z.string(),
      operatingInflows: z.string(),
      operatingOutflows: z.string(),
      investingInflows: z.string(),
      investingOutflows: z.string(),
      financingInflows: z.string(),
      financingOutflows: z.string(),
      endingBalance: z.string(),
      currency: z.string(),
      notes: z.string().nullable(),
    })).parse({
      data: newFlow,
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