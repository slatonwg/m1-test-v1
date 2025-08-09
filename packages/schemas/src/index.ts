import { pgTable, text, integer, decimal, timestamp, varchar, boolean, jsonb, date, serial, uuid } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { relations } from 'drizzle-orm';

// Base lineage fields for data governance
const lineageFields = {
  sourceSystem: varchar('source_system', { length: 100 }).notNull(),
  ingestTime: timestamp('ingest_time').notNull().defaultNow(),
  transformVersion: varchar('transform_version', { length: 50 }).notNull(),
  policyTag: varchar('policy_tag', { length: 100 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
};

// Core Entity Tables

export const counterparties = pgTable('counterparties', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  legalName: varchar('legal_name', { length: 255 }).notNull(),
  lei: varchar('lei', { length: 20 }), // Legal Entity Identifier
  swiftCode: varchar('swift_code', { length: 11 }),
  rating: varchar('rating', { length: 10 }),
  ratingAgency: varchar('rating_agency', { length: 50 }),
  sector: varchar('sector', { length: 100 }),
  domicile: varchar('domicile', { length: 3 }),
  isActive: boolean('is_active').notNull().default(true),
  riskLimit: decimal('risk_limit', { precision: 15, scale: 2 }),
  ...lineageFields,
});

export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountNumber: varchar('account_number', { length: 50 }).notNull().unique(),
  accountName: varchar('account_name', { length: 255 }).notNull(),
  bankName: varchar('bank_name', { length: 255 }).notNull(),
  counterpartyId: uuid('counterparty_id').references(() => counterparties.id),
  currency: varchar('currency', { length: 3 }).notNull(),
  accountType: varchar('account_type', { length: 50 }).notNull(), // Operating, Sweep, Investment, etc.
  entity: varchar('entity', { length: 100 }).notNull(),
  region: varchar('region', { length: 50 }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  sweepTarget: decimal('sweep_target', { precision: 15, scale: 2 }),
  minBalance: decimal('min_balance', { precision: 15, scale: 2 }),
  ...lineageFields,
});

export const cashPositions = pgTable('cash_positions', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').notNull().references(() => accounts.id),
  positionDate: date('position_date').notNull(),
  availableBalance: decimal('available_balance', { precision: 15, scale: 2 }).notNull(),
  restrictedBalance: decimal('restricted_balance', { precision: 15, scale: 2 }).notNull().default('0'),
  totalBalance: decimal('total_balance', { precision: 15, scale: 2 }).notNull(),
  valuationMethod: varchar('valuation_method', { length: 50 }).notNull().default('Mark-to-Market'),
  ...lineageFields,
});

export const cashForecasts = pgTable('cash_forecasts', {
  id: uuid('id').primaryKey().defaultRandom(),
  accountId: uuid('account_id').references(() => accounts.id),
  forecastDate: date('forecast_date').notNull(),
  entity: varchar('entity', { length: 100 }).notNull(),
  region: varchar('region', { length: 50 }).notNull(),
  scenario: varchar('scenario', { length: 50 }).notNull().default('Base'),
  receipts: decimal('receipts', { precision: 15, scale: 2 }).notNull(),
  disbursements: decimal('disbursements', { precision: 15, scale: 2 }).notNull(),
  netCashFlow: decimal('net_cash_flow', { precision: 15, scale: 2 }).notNull(),
  cumulativeCash: decimal('cumulative_cash', { precision: 15, scale: 2 }),
  forecastType: varchar('forecast_type', { length: 50 }).notNull(), // Weekly, Daily, Monthly
  ...lineageFields,
});

export const trades = pgTable('trades', {
  id: uuid('id').primaryKey().defaultRandom(),
  tradeId: varchar('trade_id', { length: 50 }).notNull().unique(),
  counterpartyId: uuid('counterparty_id').notNull().references(() => counterparties.id),
  tradeType: varchar('trade_type', { length: 50 }).notNull(), // Forward, Swap, Option, etc.
  currencyPair: varchar('currency_pair', { length: 7 }).notNull(), // EUR/USD, USD/JPY, etc.
  notional: decimal('notional', { precision: 15, scale: 2 }).notNull(),
  notionalCurrency: varchar('notional_currency', { length: 3 }).notNull(),
  tradeDate: date('trade_date').notNull(),
  valueDate: date('value_date').notNull(),
  maturityDate: date('maturity_date').notNull(),
  rate: decimal('rate', { precision: 10, scale: 6 }).notNull(),
  forwardPoints: decimal('forward_points', { precision: 8, scale: 4 }),
  mtmValue: decimal('mtm_value', { precision: 15, scale: 2 }),
  dv01: decimal('dv01', { precision: 10, scale: 2 }), // Dollar value of 01
  status: varchar('status', { length: 20 }).notNull().default('Active'),
  ...lineageFields,
});

export const bonds = pgTable('bonds', {
  id: uuid('id').primaryKey().defaultRandom(),
  cusip: varchar('cusip', { length: 9 }).unique(),
  isin: varchar('isin', { length: 12 }).unique(),
  issuerName: varchar('issuer_name', { length: 255 }).notNull(),
  instrumentType: varchar('instrument_type', { length: 100 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull(),
  principalAmount: decimal('principal_amount', { precision: 15, scale: 2 }).notNull(),
  couponRate: decimal('coupon_rate', { precision: 8, scale: 4 }).notNull(),
  couponFrequency: integer('coupon_frequency').notNull(), // payments per year
  issueDate: date('issue_date').notNull(),
  maturityDate: date('maturity_date').notNull(),
  callFeatures: jsonb('call_features'), // JSON for call provisions
  covenants: jsonb('covenants'), // JSON for financial covenants
  rating: varchar('rating', { length: 10 }),
  ratingAgency: varchar('rating_agency', { length: 50 }),
  dayCountConvention: varchar('day_count_convention', { length: 20 }).notNull().default('30/360'),
  isActive: boolean('is_active').notNull().default(true),
  ...lineageFields,
});

export const facilities = pgTable('facilities', {
  id: uuid('id').primaryKey().defaultRandom(),
  facilityName: varchar('facility_name', { length: 255 }).notNull(),
  facilityType: varchar('facility_type', { length: 100 }).notNull(), // Revolver, Term Loan, etc.
  counterpartyId: uuid('counterparty_id').notNull().references(() => counterparties.id),
  currency: varchar('currency', { length: 3 }).notNull(),
  commitmentAmount: decimal('commitment_amount', { precision: 15, scale: 2 }).notNull(),
  outstandingAmount: decimal('outstanding_amount', { precision: 15, scale: 2 }).notNull().default('0'),
  availableAmount: decimal('available_amount', { precision: 15, scale: 2 }).notNull(),
  interestRate: varchar('interest_rate', { length: 50 }).notNull(), // e.g., SOFR+175bp
  utilizationFee: decimal('utilization_fee', { precision: 5, scale: 4 }),
  commitmentFee: decimal('commitment_fee', { precision: 5, scale: 4 }),
  effectiveDate: date('effective_date').notNull(),
  maturityDate: date('maturity_date').notNull(),
  covenants: jsonb('covenants'),
  isActive: boolean('is_active').notNull().default(true),
  ...lineageFields,
});

export const policies = pgTable('policies', {
  id: uuid('id').primaryKey().defaultRandom(),
  policyName: varchar('policy_name', { length: 255 }).notNull(),
  policyType: varchar('policy_type', { length: 100 }).notNull(), // Treasury, FX, Credit, etc.
  description: text('description'),
  parameters: jsonb('parameters'), // JSON for policy parameters
  effectiveDate: date('effective_date').notNull(),
  expiryDate: date('expiry_date'),
  isActive: boolean('is_active').notNull().default(true),
  approvedBy: varchar('approved_by', { length: 255 }),
  lastReviewDate: date('last_review_date'),
  nextReviewDate: date('next_review_date'),
  ...lineageFields,
});

export const businessCalendars = pgTable('business_calendars', {
  id: uuid('id').primaryKey().defaultRandom(),
  calendarName: varchar('calendar_name', { length: 100 }).notNull(), // NYSE, TARGET2, etc.
  holidayDate: date('holiday_date').notNull(),
  holidayName: varchar('holiday_name', { length: 255 }),
  region: varchar('region', { length: 50 }).notNull(),
  isBusinessDay: boolean('is_business_day').notNull().default(false),
  ...lineageFields,
});

// Market Data Tables
export const fxRates = pgTable('fx_rates', {
  id: uuid('id').primaryKey().defaultRandom(),
  currencyPair: varchar('currency_pair', { length: 7 }).notNull(),
  rateDate: date('rate_date').notNull(),
  spotRate: decimal('spot_rate', { precision: 10, scale: 6 }).notNull(),
  bidRate: decimal('bid_rate', { precision: 10, scale: 6 }),
  askRate: decimal('ask_rate', { precision: 10, scale: 6 }),
  highRate: decimal('high_rate', { precision: 10, scale: 6 }),
  lowRate: decimal('low_rate', { precision: 10, scale: 6 }),
  closeRate: decimal('close_rate', { precision: 10, scale: 6 }),
  volatility: decimal('volatility', { precision: 8, scale: 4 }),
  ...lineageFields,
});

export const forwardRates = pgTable('forward_rates', {
  id: uuid('id').primaryKey().defaultRandom(),
  currencyPair: varchar('currency_pair', { length: 7 }).notNull(),
  rateDate: date('rate_date').notNull(),
  tenor: varchar('tenor', { length: 10 }).notNull(), // 1M, 3M, 6M, 1Y, etc.
  forwardRate: decimal('forward_rate', { precision: 10, scale: 6 }).notNull(),
  forwardPoints: decimal('forward_points', { precision: 8, scale: 4 }).notNull(),
  impliedYield: decimal('implied_yield', { precision: 8, scale: 4 }),
  ...lineageFields,
});

export const interestRateCurves = pgTable('interest_rate_curves', {
  id: uuid('id').primaryKey().defaultRandom(),
  currency: varchar('currency', { length: 3 }).notNull(),
  curveDate: date('curve_date').notNull(),
  tenor: varchar('tenor', { length: 10 }).notNull(), // 1M, 3M, 6M, 1Y, 2Y, etc.
  rate: decimal('rate', { precision: 8, scale: 4 }).notNull(),
  curveType: varchar('curve_type', { length: 50 }).notNull(), // OIS, IRS, etc.
  ...lineageFields,
});

// Relations
export const accountsRelations = relations(accounts, ({ one, many }) => ({
  counterparty: one(counterparties, {
    fields: [accounts.counterpartyId],
    references: [counterparties.id],
  }),
  cashPositions: many(cashPositions),
  cashForecasts: many(cashForecasts),
}));

export const counterpartiesRelations = relations(counterparties, ({ many }) => ({
  accounts: many(accounts),
  trades: many(trades),
  facilities: many(facilities),
}));

export const tradesRelations = relations(trades, ({ one }) => ({
  counterparty: one(counterparties, {
    fields: [trades.counterpartyId],
    references: [counterparties.id],
  }),
}));

export const facilitiesRelations = relations(facilities, ({ one }) => ({
  counterparty: one(counterparties, {
    fields: [facilities.counterpartyId],
    references: [counterparties.id],
  }),
}));

export const cashPositionsRelations = relations(cashPositions, ({ one }) => ({
  account: one(accounts, {
    fields: [cashPositions.accountId],
    references: [accounts.id],
  }),
}));

export const cashForecastsRelations = relations(cashForecasts, ({ one }) => ({
  account: one(accounts, {
    fields: [cashForecasts.accountId],
    references: [accounts.id],
  }),
}));

// Zod schemas for validation
export const insertCounterpartySchema = createInsertSchema(counterparties);
export const insertAccountSchema = createInsertSchema(accounts);
export const insertCashPositionSchema = createInsertSchema(cashPositions);
export const insertCashForecastSchema = createInsertSchema(cashForecasts);
export const insertTradeSchema = createInsertSchema(trades);
export const insertBondSchema = createInsertSchema(bonds);
export const insertFacilitySchema = createInsertSchema(facilities);
export const insertPolicySchema = createInsertSchema(policies);
export const insertBusinessCalendarSchema = createInsertSchema(businessCalendars);
export const insertFxRateSchema = createInsertSchema(fxRates);
export const insertForwardRateSchema = createInsertSchema(forwardRates);
export const insertInterestRateCurveSchema = createInsertSchema(interestRateCurves);

// Type exports
export type Counterparty = typeof counterparties.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type CashPosition = typeof cashPositions.$inferSelect;
export type CashForecast = typeof cashForecasts.$inferSelect;
export type Trade = typeof trades.$inferSelect;
export type Bond = typeof bonds.$inferSelect;
export type Facility = typeof facilities.$inferSelect;
export type Policy = typeof policies.$inferSelect;
export type BusinessCalendar = typeof businessCalendars.$inferSelect;
export type FxRate = typeof fxRates.$inferSelect;
export type ForwardRate = typeof forwardRates.$inferSelect;
export type InterestRateCurve = typeof interestRateCurves.$inferSelect;

export type InsertCounterparty = z.infer<typeof insertCounterpartySchema>;
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type InsertCashPosition = z.infer<typeof insertCashPositionSchema>;
export type InsertCashForecast = z.infer<typeof insertCashForecastSchema>;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type InsertBond = z.infer<typeof insertBondSchema>;
export type InsertFacility = z.infer<typeof insertFacilitySchema>;
export type InsertPolicy = z.infer<typeof insertPolicySchema>;
export type InsertBusinessCalendar = z.infer<typeof insertBusinessCalendarSchema>;
export type InsertFxRate = z.infer<typeof insertFxRateSchema>;
export type InsertForwardRate = z.infer<typeof insertForwardRateSchema>;
export type InsertInterestRateCurve = z.infer<typeof insertInterestRateCurveSchema>;

// Legacy interfaces for backward compatibility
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