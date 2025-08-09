import { 
  type CashPosition, type InsertCashPosition,
  type DebtInstrument, type InsertDebtInstrument,
  type FxRate, type InsertFxRate,
  type ShareRepurchase, type InsertShareRepurchase,
  type MarketData, type InsertMarketData,
  type RiskControl, type InsertRiskControl,
  type AutomationWorkflow, type InsertAutomationWorkflow,
  type DataConnection, type InsertDataConnection,
  type CashForecast, type InsertCashForecast,
  type User, type InsertUser 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Cash & Liquidity
  getAllCashPositions(): Promise<CashPosition[]>;
  getCashPosition(id: string): Promise<CashPosition | undefined>;
  createCashPosition(position: InsertCashPosition): Promise<CashPosition>;
  getAllCashForecasts(): Promise<CashForecast[]>;
  getCashForecastsByScenario(scenario: string): Promise<CashForecast[]>;
  createCashForecast(forecast: InsertCashForecast): Promise<CashForecast>;

  // Debt & Capital Markets
  getAllDebtInstruments(): Promise<DebtInstrument[]>;
  getDebtInstrument(id: string): Promise<DebtInstrument | undefined>;
  createDebtInstrument(debt: InsertDebtInstrument): Promise<DebtInstrument>;

  // FX & Rates
  getAllFxRates(): Promise<FxRate[]>;
  getFxRatesByCurrencyPair(currencyPair: string): Promise<FxRate[]>;
  createFxRate(rate: InsertFxRate): Promise<FxRate>;

  // Share Repurchase
  getShareRepurchaseData(): Promise<ShareRepurchase | undefined>;
  updateShareRepurchaseData(data: InsertShareRepurchase): Promise<ShareRepurchase>;

  // Market Data
  getAllMarketData(): Promise<MarketData[]>;
  getMarketDataByType(dataType: string): Promise<MarketData[]>;
  createMarketData(data: InsertMarketData): Promise<MarketData>;

  // Risk & Controls
  getAllRiskControls(): Promise<RiskControl[]>;
  getRiskControlsByCategory(category: string): Promise<RiskControl[]>;
  createRiskControl(control: InsertRiskControl): Promise<RiskControl>;

  // Automations
  getAllAutomationWorkflows(): Promise<AutomationWorkflow[]>;
  getAutomationWorkflow(id: string): Promise<AutomationWorkflow | undefined>;
  updateAutomationWorkflow(id: string, workflow: Partial<AutomationWorkflow>): Promise<AutomationWorkflow>;

  // Data Connections
  getAllDataConnections(): Promise<DataConnection[]>;
  getDataConnection(id: string): Promise<DataConnection | undefined>;
  updateDataConnection(id: string, connection: Partial<DataConnection>): Promise<DataConnection>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cashPositions: Map<string, CashPosition>;
  private debtInstruments: Map<string, DebtInstrument>;
  private fxRates: Map<string, FxRate>;
  private shareRepurchaseData: ShareRepurchase | undefined;
  private marketData: Map<string, MarketData>;
  private riskControls: Map<string, RiskControl>;
  private automationWorkflows: Map<string, AutomationWorkflow>;
  private dataConnections: Map<string, DataConnection>;
  private cashForecasts: Map<string, CashForecast>;

  constructor() {
    this.users = new Map();
    this.cashPositions = new Map();
    this.debtInstruments = new Map();
    this.fxRates = new Map();
    this.marketData = new Map();
    this.riskControls = new Map();
    this.automationWorkflows = new Map();
    this.dataConnections = new Map();
    this.cashForecasts = new Map();
    
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize cash positions
    const cashPositionsData: InsertCashPosition[] = [
      { bank: "JPMorgan Chase", currency: "USD", balance: "1240000000", accountType: "Operating", status: "Active" },
      { bank: "Citibank", currency: "USD", balance: "680000000", accountType: "Operating", status: "Active" },
      { bank: "HSBC", currency: "EUR", balance: "285000000", accountType: "Operating", status: "Active" },
      { bank: "Goldman Sachs", currency: "USD", balance: "195000000", accountType: "Investment", status: "Active" },
    ];

    cashPositionsData.forEach(data => {
      const id = randomUUID();
      this.cashPositions.set(id, { 
        ...data, 
        id, 
        updatedAt: new Date() 
      });
    });

    // Initialize debt instruments
    const debtData: InsertDebtInstrument[] = [
      { 
        isin: "US123456789", 
        currency: "USD", 
        coupon: "4.250", 
        maturityDate: new Date("2029-03-15"), 
        principalAmount: "1500000000", 
        issuerEntity: "Acme Corp", 
        instrumentType: "Corporate Bond" 
      },
      { 
        isin: "US987654321", 
        currency: "USD", 
        coupon: "3.750", 
        maturityDate: new Date("2026-08-01"), 
        principalAmount: "2000000000", 
        issuerEntity: "Acme Corp", 
        instrumentType: "Corporate Bond" 
      },
      { 
        isin: "XS1234567890", 
        currency: "EUR", 
        coupon: "2.125", 
        maturityDate: new Date("2027-12-15"), 
        principalAmount: "750000000", 
        issuerEntity: "Acme Europe", 
        instrumentType: "Eurobond" 
      },
    ];

    debtData.forEach(data => {
      const id = randomUUID();
      this.debtInstruments.set(id, { ...data, id });
    });

    // Initialize FX rates
    const fxData: InsertFxRate[] = [
      { currencyPair: "EUR/USD", spotRate: "1.0842", change: "0.0012", changePercent: "0.11", tenor: "SPOT" },
      { currencyPair: "GBP/USD", spotRate: "1.2645", change: "-0.0023", changePercent: "-0.18", tenor: "SPOT" },
      { currencyPair: "USD/JPY", spotRate: "148.75", change: "0.32", changePercent: "0.22", tenor: "SPOT" },
      { currencyPair: "EUR/USD", spotRate: "1.0820", change: "0.0000", changePercent: "0.00", tenor: "1M", forwardRate: "1.0820" },
      { currencyPair: "EUR/USD", spotRate: "1.0785", change: "0.0000", changePercent: "0.00", tenor: "3M", forwardRate: "1.0785" },
      { currencyPair: "EUR/USD", spotRate: "1.0695", change: "0.0000", changePercent: "0.00", tenor: "12M", forwardRate: "1.0695" },
    ];

    fxData.forEach(data => {
      const id = randomUUID();
      this.fxRates.set(id, { 
        ...data, 
        id, 
        updatedAt: new Date() 
      });
    });

    // Initialize share repurchase data
    this.shareRepurchaseData = {
      id: randomUUID(),
      totalAuthorization: "3000000000",
      completedAmount: "1700000000",
      remainingAmount: "1300000000",
      monthlyExecution: "185000000",
      targetCompletionDate: new Date("2024-06-30"),
      updatedAt: new Date()
    };

    // Initialize cash forecasts
    const forecastData: InsertCashForecast[] = Array.from({ length: 12 }, (_, i) => ({
      week: i + 1,
      forecastDate: new Date(Date.now() + (i * 7 * 24 * 60 * 60 * 1000)),
      projectedCash: (2.4 + Math.random() * 0.5 - 0.25).toFixed(1) + "000000000",
      scenario: "Base",
      confidence: "0.85"
    }));

    forecastData.forEach(data => {
      const id = randomUUID();
      this.cashForecasts.set(id, { ...data, id });
    });

    // Initialize risk controls
    const riskControlsData: InsertRiskControl[] = [
      { controlName: "Cash Reconciliation", status: "Complete", category: "SOX", responsible: "Treasury Team", lastReview: new Date(), nextReview: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      { controlName: "Investment Authorization", status: "Complete", category: "SOX", responsible: "CFO", lastReview: new Date(), nextReview: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      { controlName: "Derivatives Valuation", status: "In Progress", category: "SOX", responsible: "Finance Team", lastReview: new Date(), nextReview: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) },
      { controlName: "Bank Reconciliation Timing", status: "Open", category: "BSI", responsible: "Treasury Team", lastReview: new Date(), nextReview: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    ];

    riskControlsData.forEach(data => {
      const id = randomUUID();
      this.riskControls.set(id, { ...data, id });
    });

    // Initialize automation workflows
    const automationData: InsertAutomationWorkflow[] = [
      { name: "Weekly Treasury Watch", description: "Automated weekly summary of treasury position, market movements, and key metrics delivered to stakeholders every Friday.", isEnabled: true, frequency: "Weekly", lastRun: new Date(), nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      { name: "Monthly FX Newsletter", description: "Generate monthly FX market commentary with P&L impact analysis and forward outlook for distribution to finance team.", isEnabled: true, frequency: "Monthly", lastRun: new Date(), nextRun: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      { name: "Daily Liquidity Digest", description: "Daily cash position summary with intraday movements and next-day forecast.", isEnabled: false, frequency: "Daily", lastRun: new Date(), nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000) },
      { name: "10b5-1 Compliance Check", description: "Automated compliance monitoring for share repurchase program execution.", isEnabled: true, frequency: "Daily", lastRun: new Date(), nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    ];

    automationData.forEach(data => {
      const id = randomUUID();
      this.automationWorkflows.set(id, { ...data, id });
    });

    // Initialize data connections
    const connectionsData: InsertDataConnection[] = [
      { name: "SAP ERP", type: "ERP", status: "Connected", description: "Core financial data and GL feeds", lastSync: new Date(), schema: { tables: ["GL_ACCOUNTS", "CASH_FLOWS", "BANK_STATEMENTS"], fields: 125 } },
      { name: "Bloomberg Terminal", type: "Market Data", status: "Simulated", description: "Market data and pricing feeds", lastSync: new Date(), schema: { feeds: ["FX_RATES", "BOND_PRICES", "INDICES"], symbols: 847 } },
      { name: "JPMorgan Treasury", type: "Banking", status: "Connected", description: "Bank account and transaction data", lastSync: new Date(), schema: { accounts: ["OPERATING", "INVESTMENT"], transactions: 15000 } },
      { name: "Salesforce CRM", type: "CRM", status: "Connected", description: "Customer and investor relations data", lastSync: new Date(), schema: { objects: ["ACCOUNTS", "CONTACTS", "OPPORTUNITIES"], records: 25000 } },
    ];

    connectionsData.forEach(data => {
      const id = randomUUID();
      this.dataConnections.set(id, { ...data, id });
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Cash position methods
  async getAllCashPositions(): Promise<CashPosition[]> {
    return Array.from(this.cashPositions.values());
  }

  async getCashPosition(id: string): Promise<CashPosition | undefined> {
    return this.cashPositions.get(id);
  }

  async createCashPosition(position: InsertCashPosition): Promise<CashPosition> {
    const id = randomUUID();
    const cashPosition: CashPosition = { 
      ...position, 
      id, 
      updatedAt: new Date() 
    };
    this.cashPositions.set(id, cashPosition);
    return cashPosition;
  }

  // Cash forecast methods
  async getAllCashForecasts(): Promise<CashForecast[]> {
    return Array.from(this.cashForecasts.values());
  }

  async getCashForecastsByScenario(scenario: string): Promise<CashForecast[]> {
    return Array.from(this.cashForecasts.values()).filter(f => f.scenario === scenario);
  }

  async createCashForecast(forecast: InsertCashForecast): Promise<CashForecast> {
    const id = randomUUID();
    const cashForecast: CashForecast = { ...forecast, id };
    this.cashForecasts.set(id, cashForecast);
    return cashForecast;
  }

  // Debt instrument methods
  async getAllDebtInstruments(): Promise<DebtInstrument[]> {
    return Array.from(this.debtInstruments.values());
  }

  async getDebtInstrument(id: string): Promise<DebtInstrument | undefined> {
    return this.debtInstruments.get(id);
  }

  async createDebtInstrument(debt: InsertDebtInstrument): Promise<DebtInstrument> {
    const id = randomUUID();
    const debtInstrument: DebtInstrument = { ...debt, id };
    this.debtInstruments.set(id, debtInstrument);
    return debtInstrument;
  }

  // FX rate methods
  async getAllFxRates(): Promise<FxRate[]> {
    return Array.from(this.fxRates.values());
  }

  async getFxRatesByCurrencyPair(currencyPair: string): Promise<FxRate[]> {
    return Array.from(this.fxRates.values()).filter(rate => rate.currencyPair === currencyPair);
  }

  async createFxRate(rate: InsertFxRate): Promise<FxRate> {
    const id = randomUUID();
    const fxRate: FxRate = { 
      ...rate, 
      id, 
      updatedAt: new Date() 
    };
    this.fxRates.set(id, fxRate);
    return fxRate;
  }

  // Share repurchase methods
  async getShareRepurchaseData(): Promise<ShareRepurchase | undefined> {
    return this.shareRepurchaseData;
  }

  async updateShareRepurchaseData(data: InsertShareRepurchase): Promise<ShareRepurchase> {
    this.shareRepurchaseData = {
      id: this.shareRepurchaseData?.id || randomUUID(),
      ...data,
      updatedAt: new Date()
    };
    return this.shareRepurchaseData;
  }

  // Market data methods
  async getAllMarketData(): Promise<MarketData[]> {
    return Array.from(this.marketData.values());
  }

  async getMarketDataByType(dataType: string): Promise<MarketData[]> {
    return Array.from(this.marketData.values()).filter(data => data.dataType === dataType);
  }

  async createMarketData(data: InsertMarketData): Promise<MarketData> {
    const id = randomUUID();
    const marketData: MarketData = { 
      ...data, 
      id, 
      updatedAt: new Date() 
    };
    this.marketData.set(id, marketData);
    return marketData;
  }

  // Risk control methods
  async getAllRiskControls(): Promise<RiskControl[]> {
    return Array.from(this.riskControls.values());
  }

  async getRiskControlsByCategory(category: string): Promise<RiskControl[]> {
    return Array.from(this.riskControls.values()).filter(control => control.category === category);
  }

  async createRiskControl(control: InsertRiskControl): Promise<RiskControl> {
    const id = randomUUID();
    const riskControl: RiskControl = { ...control, id };
    this.riskControls.set(id, riskControl);
    return riskControl;
  }

  // Automation workflow methods
  async getAllAutomationWorkflows(): Promise<AutomationWorkflow[]> {
    return Array.from(this.automationWorkflows.values());
  }

  async getAutomationWorkflow(id: string): Promise<AutomationWorkflow | undefined> {
    return this.automationWorkflows.get(id);
  }

  async updateAutomationWorkflow(id: string, workflow: Partial<AutomationWorkflow>): Promise<AutomationWorkflow> {
    const existing = this.automationWorkflows.get(id);
    if (!existing) {
      throw new Error('Automation workflow not found');
    }
    const updated = { ...existing, ...workflow };
    this.automationWorkflows.set(id, updated);
    return updated;
  }

  // Data connection methods
  async getAllDataConnections(): Promise<DataConnection[]> {
    return Array.from(this.dataConnections.values());
  }

  async getDataConnection(id: string): Promise<DataConnection | undefined> {
    return this.dataConnections.get(id);
  }

  async updateDataConnection(id: string, connection: Partial<DataConnection>): Promise<DataConnection> {
    const existing = this.dataConnections.get(id);
    if (!existing) {
      throw new Error('Data connection not found');
    }
    const updated = { ...existing, ...connection };
    this.dataConnections.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
