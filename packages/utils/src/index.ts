// Utility functions for treasury operations and data handling
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Class name utility for shadcn/ui components
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Currency formatting utilities
 */
export function formatCurrency(amount: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatCurrencyCompact(amount: number): string {
  const absAmount = Math.abs(amount);
  if (absAmount >= 1e12) {
    return formatCurrency(amount / 1e12, 1) + 'T';
  } else if (absAmount >= 1e9) {
    return formatCurrency(amount / 1e9, 1) + 'B';
  } else if (absAmount >= 1e6) {
    return formatCurrency(amount / 1e6, 1) + 'M';
  } else if (absAmount >= 1e3) {
    return formatCurrency(amount / 1e3, 1) + 'K';
  }
  return formatCurrency(amount, 0);
}

/**
 * Business day calculation utilities
 */
export enum BusinessDayConvention {
  Following = 'Following',
  ModifiedFollowing = 'ModifiedFollowing',
  Preceding = 'Preceding',
  ModifiedPreceding = 'ModifiedPreceding',
  Unadjusted = 'Unadjusted',
}

export enum DayCountConvention {
  ACT_360 = 'ACT/360',
  ACT_365 = 'ACT/365',
  ACT_ACT = 'ACT/ACT',
  THIRTY_360 = '30/360',
  THIRTY_E_360 = '30E/360',
}

export class BusinessDayCalendar {
  private holidays: Set<string>;
  
  constructor(public name: string, holidays: Date[] = []) {
    this.holidays = new Set(holidays.map(d => d.toISOString().split('T')[0]));
  }
  
  isBusinessDay(date: Date): boolean {
    const dayOfWeek = date.getDay();
    const dateStr = date.toISOString().split('T')[0];
    
    // Weekend check
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return false;
    }
    
    // Holiday check
    return !this.holidays.has(dateStr);
  }
  
  addBusinessDays(date: Date, days: number): Date {
    const result = new Date(date);
    let remainingDays = Math.abs(days);
    const direction = days > 0 ? 1 : -1;
    
    while (remainingDays > 0) {
      result.setDate(result.getDate() + direction);
      if (this.isBusinessDay(result)) {
        remainingDays--;
      }
    }
    
    return result;
  }
  
  adjustDate(date: Date, convention: BusinessDayConvention): Date {
    if (convention === BusinessDayConvention.Unadjusted || this.isBusinessDay(date)) {
      return new Date(date);
    }
    
    switch (convention) {
      case BusinessDayConvention.Following:
        return this.addBusinessDays(date, 1);
      case BusinessDayConvention.Preceding:
        return this.addBusinessDays(date, -1);
      case BusinessDayConvention.ModifiedFollowing: {
        const adjusted = this.addBusinessDays(date, 1);
        if (adjusted.getMonth() !== date.getMonth()) {
          return this.addBusinessDays(date, -1);
        }
        return adjusted;
      }
      case BusinessDayConvention.ModifiedPreceding: {
        const adjusted = this.addBusinessDays(date, -1);
        if (adjusted.getMonth() !== date.getMonth()) {
          return this.addBusinessDays(date, 1);
        }
        return adjusted;
      }
      default:
        return new Date(date);
    }
  }
}

/**
 * Day count calculation utilities
 */
export function calculateDayCount(
  startDate: Date,
  endDate: Date,
  convention: DayCountConvention
): { days: number; yearFraction: number } {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  switch (convention) {
    case DayCountConvention.ACT_360: {
      const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      return { days, yearFraction: days / 360 };
    }
    case DayCountConvention.ACT_365: {
      const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      return { days, yearFraction: days / 365 };
    }
    case DayCountConvention.ACT_ACT: {
      const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const startYear = start.getFullYear();
      const endYear = end.getFullYear();
      
      if (startYear === endYear) {
        const isLeapYear = (startYear % 4 === 0 && startYear % 100 !== 0) || (startYear % 400 === 0);
        const daysInYear = isLeapYear ? 366 : 365;
        return { days, yearFraction: days / daysInYear };
      } else {
        // More complex calculation for cross-year periods
        const yearFraction = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
        return { days, yearFraction };
      }
    }
    case DayCountConvention.THIRTY_360: {
      const d1 = Math.min(start.getDate(), 30);
      const d2 = end.getDate() === 31 && d1 >= 30 ? 30 : end.getDate();
      const days = 360 * (end.getFullYear() - start.getFullYear()) +
                   30 * (end.getMonth() - start.getMonth()) +
                   (d2 - d1);
      return { days, yearFraction: days / 360 };
    }
    case DayCountConvention.THIRTY_E_360: {
      const d1 = Math.min(start.getDate(), 30);
      const d2 = Math.min(end.getDate(), 30);
      const days = 360 * (end.getFullYear() - start.getFullYear()) +
                   30 * (end.getMonth() - start.getMonth()) +
                   (d2 - d1);
      return { days, yearFraction: days / 360 };
    }
    default:
      throw new Error(`Unsupported day count convention: ${convention}`);
  }
}

/**
 * Currency conversion utilities
 */
export interface CurrencyRate {
  baseCurrency: string;
  quoteCurrency: string;
  rate: number;
  date: Date;
}

export class CurrencyConverter {
  private rates: Map<string, CurrencyRate>;
  
  constructor(rates: CurrencyRate[] = []) {
    this.rates = new Map();
    rates.forEach(rate => {
      const key = `${rate.baseCurrency}/${rate.quoteCurrency}`;
      this.rates.set(key, rate);
      
      // Add inverse rate
      const inverseKey = `${rate.quoteCurrency}/${rate.baseCurrency}`;
      this.rates.set(inverseKey, {
        baseCurrency: rate.quoteCurrency,
        quoteCurrency: rate.baseCurrency,
        rate: 1 / rate.rate,
        date: rate.date,
      });
    });
  }
  
  convert(amount: number, fromCurrency: string, toCurrency: string): number {
    if (fromCurrency === toCurrency) {
      return amount;
    }
    
    const key = `${fromCurrency}/${toCurrency}`;
    const rate = this.rates.get(key);
    
    if (!rate) {
      throw new Error(`Exchange rate not available for ${key}`);
    }
    
    return amount * rate.rate;
  }
  
  getRate(fromCurrency: string, toCurrency: string): number {
    const key = `${fromCurrency}/${toCurrency}`;
    const rate = this.rates.get(key);
    
    if (!rate) {
      throw new Error(`Exchange rate not available for ${key}`);
    }
    
    return rate.rate;
  }
  
  updateRate(rate: CurrencyRate): void {
    const key = `${rate.baseCurrency}/${rate.quoteCurrency}`;
    this.rates.set(key, rate);
    
    // Update inverse rate
    const inverseKey = `${rate.quoteCurrency}/${rate.baseCurrency}`;
    this.rates.set(inverseKey, {
      baseCurrency: rate.quoteCurrency,
      quoteCurrency: rate.baseCurrency,
      rate: 1 / rate.rate,
      date: rate.date,
    });
  }
}

/**
 * Financial calculation utilities
 */
export function calculatePresentValue(
  futureValue: number,
  rate: number,
  periods: number
): number {
  return futureValue / Math.pow(1 + rate, periods);
}

export function calculateFutureValue(
  presentValue: number,
  rate: number,
  periods: number
): number {
  return presentValue * Math.pow(1 + rate, periods);
}

export function calculateForwardRate(
  spotRate: number,
  domesticRate: number,
  foreignRate: number,
  timeToMaturity: number
): number {
  return spotRate * Math.exp((domesticRate - foreignRate) * timeToMaturity);
}

export function calculateDV01(
  notional: number,
  duration: number
): number {
  return notional * duration * 0.0001; // 1 basis point
}

/**
 * Pre-defined business day calendars
 */

// NYSE holidays for 2025
const nyseHolidays2025 = [
  new Date('2025-01-01'), // New Year's Day
  new Date('2025-01-20'), // Martin Luther King Jr. Day
  new Date('2025-02-17'), // Presidents' Day
  new Date('2025-04-18'), // Good Friday
  new Date('2025-05-26'), // Memorial Day
  new Date('2025-06-19'), // Juneteenth
  new Date('2025-07-04'), // Independence Day
  new Date('2025-09-01'), // Labor Day
  new Date('2025-11-27'), // Thanksgiving
  new Date('2025-12-25'), // Christmas Day
];

// TARGET2 holidays for 2025
const target2Holidays2025 = [
  new Date('2025-01-01'), // New Year's Day
  new Date('2025-04-18'), // Good Friday
  new Date('2025-04-21'), // Easter Monday
  new Date('2025-05-01'), // Labour Day
  new Date('2025-12-25'), // Christmas Day
  new Date('2025-12-26'), // Boxing Day
];

export const NYSE_CALENDAR = new BusinessDayCalendar('NYSE', nyseHolidays2025);
export const TARGET2_CALENDAR = new BusinessDayCalendar('TARGET2', target2Holidays2025);
export const LONDON_CALENDAR = new BusinessDayCalendar('London', [
  new Date('2025-01-01'), // New Year's Day
  new Date('2025-04-18'), // Good Friday
  new Date('2025-04-21'), // Easter Monday
  new Date('2025-05-05'), // Early May Bank Holiday
  new Date('2025-05-26'), // Spring Bank Holiday
  new Date('2025-08-25'), // Summer Bank Holiday
  new Date('2025-12-25'), // Christmas Day
  new Date('2025-12-26'), // Boxing Day
]);

/**
 * Data validation utilities
 */
export function validateISIN(isin: string): boolean {
  if (isin.length !== 12) {
    return false;
  }
  
  // Basic format check: 2 letters + 9 alphanumeric + 1 check digit
  const pattern = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;
  return pattern.test(isin);
}

export function validateCUSIP(cusip: string): boolean {
  if (cusip.length !== 9) {
    return false;
  }
  
  // Basic format check: 8 alphanumeric + 1 check digit
  const pattern = /^[A-Z0-9]{8}[0-9]$/;
  return pattern.test(cusip);
}

export function validateLEI(lei: string): boolean {
  if (lei.length !== 20) {
    return false;
  }
  
  // Basic format check: 18 alphanumeric + 2 check digits
  const pattern = /^[A-Z0-9]{18}[0-9]{2}$/;
  return pattern.test(lei);
}

/**
 * Risk calculation utilities
 */
export function calculateVaR(
  returns: number[],
  confidenceLevel: number = 0.95
): number {
  const sortedReturns = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidenceLevel) * sortedReturns.length);
  return -sortedReturns[index];
}

export function calculateExpectedShortfall(
  returns: number[],
  confidenceLevel: number = 0.95
): number {
  const sortedReturns = [...returns].sort((a, b) => a - b);
  const varIndex = Math.floor((1 - confidenceLevel) * sortedReturns.length);
  const tailReturns = sortedReturns.slice(0, varIndex + 1);
  const sum = tailReturns.reduce((acc, ret) => acc + ret, 0);
  return -sum / tailReturns.length;
}