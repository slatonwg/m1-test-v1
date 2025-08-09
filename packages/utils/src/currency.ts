/**
 * Format currency for display in financial applications
 */
export function formatCurrency(amount: number, decimals = 1): string {
  if (amount >= 1e9) return `$${(amount / 1e9).toFixed(decimals)}B`;
  if (amount >= 1e6) return `$${(amount / 1e6).toFixed(0)}M`;
  return `$${amount.toFixed(0)}`;
}

/**
 * Compact formatting for KPI tiles with proper scaling
 */
export function formatCurrencyCompact(amount: number): string {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  
  if (absAmount >= 1e9) {
    return `${sign}$${(absAmount / 1e9).toFixed(1)}B`;
  } else if (absAmount >= 1e6) {
    return `${sign}$${(absAmount / 1e6).toFixed(0)}M`;
  } else if (absAmount >= 1e3) {
    return `${sign}$${(absAmount / 1e3).toFixed(0)}K`;
  } else {
    return `${sign}$${absAmount.toFixed(0)}`;
  }
}

/**
 * Format currency with full precision for detailed views
 */
export function formatCurrencyFull(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format percentage values
 */
export function formatPercentage(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}