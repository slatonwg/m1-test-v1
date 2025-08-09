// Common types for the application
export interface KPICard {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: string;
  color: string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: any;
}

export interface FinancialMetrics {
  cashOnHand: number;
  totalLiquidity: number;
  netDebt: number;
  weightedAvgCoupon: number;
  revolvingCredit: number;
  minCashTarget: number;
}

export interface MarketUpdate {
  id: string;
  title: string;
  description: string;
  category: 'fed' | 'credit' | 'fx' | 'equity';
  impact: 'positive' | 'negative' | 'neutral';
  timestamp: Date;
}

export interface TreasurerAlert {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: 'funding' | 'fx' | 'repurchase' | 'risk';
  dueDate?: Date;
}

export interface BoardPackSection {
  id: string;
  name: string;
  enabled: boolean;
  content?: string;
  lastGenerated?: Date;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  isEnabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
  status: 'active' | 'paused' | 'error';
}

export interface DataConnection {
  id: string;
  name: string;
  type: 'erp' | 'banking' | 'market_data' | 'crm';
  status: 'connected' | 'simulated' | 'offline';
  description: string;
  lastSync?: Date;
  schema?: any;
  healthScore: number;
}

export interface RiskControl {
  id: string;
  name: string;
  category: 'sox' | 'bsi' | 'operational';
  status: 'complete' | 'in_progress' | 'open' | 'overdue';
  owner: string;
  lastReview?: Date;
  nextReview?: Date;
  description?: string;
  severity?: 'high' | 'medium' | 'low';
}

export interface FXPosition {
  id: string;
  currencyPair: string;
  notional: number;
  currency: string;
  hedgeRatio: number;
  averageRate: number;
  unrealizedPnL: number;
  maturityDate?: Date;
}

export interface DebtInstrument {
  id: string;
  isin: string;
  currency: string;
  coupon: number;
  maturityDate: Date;
  principalAmount: number;
  issuerEntity: string;
  instrumentType: string;
  currentPrice?: number;
  ytm?: number;
}

export interface CashForecast {
  id: string;
  date: Date;
  scenario: 'base' | 'stress' | 'upside';
  projectedCash: number;
  inflows: number;
  outflows: number;
  confidence: number;
  drivers?: string[];
}

export interface ShareRepurchaseProgram {
  id: string;
  totalAuthorization: number;
  completedAmount: number;
  remainingAmount: number;
  monthlyExecution: number;
  targetCompletionDate: Date;
  averagePrice: number;
  volumeWeightedPrice: number;
  executionPace: 'ahead' | 'on_track' | 'behind';
}

// Form types
export interface ContactForm {
  name: string;
  email: string;
  company: string;
  message: string;
}

export interface SettingsForm {
  companyName: string;
  theme: 'light' | 'dark' | 'system';
  primaryColor: string;
  baseCurrency: string;
  dateFormat: string;
  timezone: string;
  enableNotifications: boolean;
  autoRefresh: boolean;
  refreshInterval: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Utility types
export type SortDirection = 'asc' | 'desc';
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
export type ViewMode = 'grid' | 'list' | 'table';

export interface TableColumn<T> {
  key: keyof T;
  title: string;
  sortable?: boolean;
  width?: string;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface SearchFilters {
  query?: string;
  category?: string;
  status?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}
