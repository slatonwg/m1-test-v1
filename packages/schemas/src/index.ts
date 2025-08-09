// Base schemas for the m1 corporate finance platform
export interface CashPosition {
  id: string;
  bank: string;
  currency: string;
  balance: string;
  accountType: string;
  status: string;
  updatedAt: string;
}

export interface DailyCashFlow {
  id: string;
  date: string;
  operatingInflows: string;
  operatingOutflows: string;
  investingInflows: string;
  investingOutflows: string;
  financingInflows: string;
  financingOutflows: string;
}

export interface CashFlowLineItem {
  id: string;
  date: string;
  description: string;
  amount: string;
  category: string;
  subcategory: string;
}

export interface CashForecast {
  week: number;
  forecastDate: string;
  projectedCash: string;
  scenario: string;
}

export interface FxRate {
  id: string;
  currencyPair: string;
  spotRate: string;
  forwardRate?: string;
  tenor: string;
  change: string;
  changePercent: string;
  updatedAt: string;
}

export interface DebtInstrument {
  id: string;
  isin: string;
  instrumentType: string;
  currency: string;
  principalAmount: string;
  coupon: string;
  maturityDate: string;
  issuerEntity: string;
}

export interface ShareRepurchase {
  id: string;
  programName: string;
  authorization: string;
  executed: string;
  remaining: string;
  avgPrice: string;
  sharesBought: string;
  startDate: string;
  endDate: string;
}

export interface RiskControl {
  controlName: string;
  status: string;
  lastChecked: string;
  nextReview: string;
  owner: string;
}

export interface AutomationWorkflow {
  name: string;
  description: string;
  status: string;
  frequency: string;
  lastRun: string;
  nextRun: string;
}

export interface DataConnection {
  name: string;
  type: string;
  status: string;
  lastSync: string;
  provider: string;
}