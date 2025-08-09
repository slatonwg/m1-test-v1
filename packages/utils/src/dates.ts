import { format, isValid, parseISO } from 'date-fns';

/**
 * Format date for display in financial applications
 */
export function formatDate(date: Date | string, pattern = 'MMM dd, yyyy'): string {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return '';
  return format(parsedDate, pattern);
}

/**
 * Format date for table headers in cash flow statements
 */
export function formatDateShort(date: Date | string): string {
  return formatDate(date, 'MMM dd');
}

/**
 * Format date for API responses
 */
export function formatDateISO(date: Date): string {
  return date.toISOString();
}

/**
 * Get current date for default values
 */
export function getCurrentDate(): Date {
  return new Date();
}

/**
 * Get date range for queries
 */
export function getDateRange(days: number): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return { start, end };
}