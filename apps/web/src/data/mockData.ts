import { ChartDataPoint, MarketUpdate, TreasurerAlert, FinancialMetrics } from "@/lib/types";

// Financial Metrics
export const mockFinancialMetrics: FinancialMetrics = {
  cashOnHand: 2400000000,
  totalLiquidity: 4800000000,
  netDebt: 8200000000,
  weightedAvgCoupon: 4.35,
  revolvingCredit: 2000000000,
  minCashTarget: 500000000,
};

// Chart Data
export const mockLiquidityTrendData: ChartDataPoint[] = [
  { name: 'Jan', value: 4.2, month: 'January' },
  { name: 'Feb', value: 4.1, month: 'February' },
  { name: 'Mar', value: 4.3, month: 'March' },
  { name: 'Apr', value: 4.5, month: 'April' },
  { name: 'May', value: 4.4, month: 'May' },
  { name: 'Jun', value: 4.6, month: 'June' },
  { name: 'Jul', value: 4.5, month: 'July' },
  { name: 'Aug', value: 4.7, month: 'August' },
  { name: 'Sep', value: 4.6, month: 'September' },
  { name: 'Oct', value: 4.8, month: 'October' },
  { name: 'Nov', value: 4.9, month: 'November' },
  { name: 'Dec', value: 4.8, month: 'December' },
];

export const mockMaturityWallData: ChartDataPoint[] = [
  { name: '2024', USD: 1.2, EUR: 0, year: '2024' },
  { name: '2025', USD: 0.8, EUR: 0.3, year: '2025' },
  { name: '2026', USD: 2.0, EUR: 0, year: '2026' },
  { name: '2027', USD: 1.5, EUR: 0.5, year: '2027' },
  { name: '2028', USD: 1.8, EUR: 0, year: '2028' },
  { name: '2029', USD: 1.5, EUR: 0.2, year: '2029' },
  { name: '2030+', USD: 0.7, EUR: 0, year: '2030+' },
];

export const mockCashForecastData: ChartDataPoint[] = Array.from({ length: 12 }, (_, i) => ({
  name: `Week ${i + 1}`,
  value: 2.4 + Math.random() * 0.5 - 0.25,
  week: i + 1,
  minimumTarget: 0.5,
}));

export const mockForwardCurveData: ChartDataPoint[] = [
  { name: 'Spot', value: 1.0842, tenor: 'SPOT' },
  { name: '1M', value: 1.0820, tenor: '1M' },
  { name: '3M', value: 1.0785, tenor: '3M' },
  { name: '6M', value: 1.0742, tenor: '6M' },
  { name: '9M', value: 1.0705, tenor: '9M' },
  { name: '12M', value: 1.0695, tenor: '12M' },
  { name: '18M', value: 1.0665, tenor: '18M' },
  { name: '24M', value: 1.0638, tenor: '24M' },
];

export const mockShareRepurchaseData: ChartDataPoint[] = [
  { name: 'Jan', actual: 150, plan: 180, month: 'January' },
  { name: 'Feb', actual: 170, plan: 180, month: 'February' },
  { name: 'Mar', actual: 190, plan: 180, month: 'March' },
  { name: 'Apr', actual: 160, plan: 180, month: 'April' },
  { name: 'May', actual: 185, plan: 180, month: 'May' },
  { name: 'Jun', actual: 200, plan: 180, month: 'June' },
  { name: 'Jul', actual: 175, plan: 180, month: 'July' },
  { name: 'Aug', actual: 195, plan: 180, month: 'August' },
  { name: 'Sep', actual: 180, plan: 180, month: 'September' },
  { name: 'Oct', actual: 165, plan: 180, month: 'October' },
  { name: 'Nov', actual: 185, plan: 180, month: 'November' },
  { name: 'Dec', actual: 185, plan: 180, month: 'December' },
];

export const mockInterestExpenseData: ChartDataPoint[] = [
  { name: '2020', fixed: 180, floating: 45, year: '2020' },
  { name: '2021', fixed: 195, floating: 38, year: '2021' },
  { name: '2022', fixed: 210, floating: 52, year: '2022' },
  { name: '2023', fixed: 225, floating: 48, year: '2023' },
  { name: '2024E', fixed: 240, floating: 55, year: '2024E' },
];

// Market Updates
export const mockMarketUpdates: MarketUpdate[] = [
  {
    id: '1',
    title: 'Fed Holds Rates Steady',
    description: 'Federal Reserve maintains 5.25-5.50% target range, signals data-dependent approach for 2024',
    category: 'fed',
    impact: 'neutral',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Credit Spreads Tighten',
    description: 'Investment grade spreads narrow 5bps week-over-week on strong earnings momentum',
    category: 'credit',
    impact: 'positive',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Dollar Strength Continues',
    description: 'DXY up 0.8% on robust economic data, EUR/USD tests 1.0800 support',
    category: 'fx',
    impact: 'neutral',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
];

// Treasurer's Alerts
export const mockTreasurerAlerts: TreasurerAlert[] = [
  {
    id: '1',
    title: 'Q1 Funding Window',
    description: '$1.2B term loan maturing March 2024. Market conditions favorable for refinancing.',
    priority: 'high',
    category: 'funding',
    dueDate: new Date('2024-03-15'),
  },
  {
    id: '2',
    title: 'FX Hedge Rolling',
    description: 'EUR exposure hedges expire Dec 31. Consider extending based on forward curve.',
    priority: 'medium',
    category: 'fx',
    dueDate: new Date('2024-12-31'),
  },
  {
    id: '3',
    title: '10b5-1 Execution',
    description: 'On track to complete $1.3B authorization by Q2 2024 based on current pace.',
    priority: 'low',
    category: 'repurchase',
  },
];

// Quick Actions
export const mockQuickActions = [
  {
    id: 'board-pack',
    title: 'Create Board Pack',
    description: 'Generate comprehensive board presentation',
    icon: 'file-plus',
    color: 'primary',
  },
  {
    id: 'fx-hedge',
    title: 'Run FX Hedge Plan',
    description: 'Execute foreign exchange hedging strategy',
    icon: 'shield',
    color: 'green',
  },
  {
    id: 'repurchase-grid',
    title: 'Update 10b5-1 Grid',
    description: 'Refresh share repurchase execution parameters',
    icon: 'grid-3x3',
    color: 'purple',
  },
  {
    id: 'ai-copilot',
    title: 'Ask AI Copilot',
    description: 'Get AI-powered treasury insights',
    icon: 'message-circle',
    color: 'blue',
  },
];

// Currency formatting helper
export const formatCurrency = (amount: number, currency = 'USD', decimals = 0): string => {
  const absAmount = Math.abs(amount);
  let formattedAmount: string;
  let suffix: string;

  if (absAmount >= 1e9) {
    formattedAmount = (amount / 1e9).toFixed(decimals);
    suffix = 'B';
  } else if (absAmount >= 1e6) {
    formattedAmount = (amount / 1e6).toFixed(decimals);
    suffix = 'M';
  } else if (absAmount >= 1e3) {
    formattedAmount = (amount / 1e3).toFixed(decimals);
    suffix = 'K';
  } else {
    formattedAmount = amount.toFixed(decimals);
    suffix = '';
  }

  const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  return `${symbol}${formattedAmount}${suffix}`;
};

// Date formatting helper
export const formatDate = (date: Date, format = 'short'): string => {
  if (format === 'short') {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } else if (format === 'long') {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } else if (format === 'time') {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString();
};

// Percentage formatting helper
export const formatPercentage = (value: number, decimals = 2): string => {
  return `${value.toFixed(decimals)}%`;
};

// Number formatting helper
export const formatNumber = (value: number, decimals = 0): string => {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

// Color helpers for status indicators
export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'active':
    case 'connected':
    case 'complete':
    case 'success':
      return 'green';
    case 'warning':
    case 'pending':
    case 'in_progress':
    case 'simulated':
      return 'yellow';
    case 'error':
    case 'failed':
    case 'offline':
    case 'overdue':
      return 'red';
    case 'inactive':
    case 'paused':
      return 'gray';
    default:
      return 'blue';
  }
};

// Generate random data for demonstrations
export const generateRandomData = (length: number, min = 0, max = 100): number[] => {
  return Array.from({ length }, () => Math.random() * (max - min) + min);
};

// Mock API delay simulation
export const mockApiDelay = (ms = 1000): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};
