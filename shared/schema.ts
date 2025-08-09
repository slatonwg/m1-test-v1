import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth tables and schemas
export * from './auth-schema';

// Tenants table for multi-tenancy
export const tenants = pgTable("tenants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  domain: text("domain").notNull().unique(),
  ssoEnabled: boolean("sso_enabled").default(false),
  ssoProvider: text("sso_provider"), // 'workos', 'auth0', etc.
  ssoConnectionId: text("sso_connection_id"),
  scimEnabled: boolean("scim_enabled").default(false),
  scimToken: text("scim_token"),
  settings: jsonb("settings").default({}),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  tenantId: varchar("tenant_id").references(() => tenants.id),
  role: text("role").notNull().default("Viewer"),
  department: text("department"),
  isActive: boolean("is_active").default(true),
  lastLogin: timestamp("last_login"),
  ssoProviderId: text("sso_provider_id"),
  ssoUserId: text("sso_user_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const cashPositions = pgTable("cash_positions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bank: text("bank").notNull(),
  currency: text("currency").notNull(),
  balance: decimal("balance", { precision: 15, scale: 2 }).notNull(),
  accountType: text("account_type").notNull(),
  status: text("status").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const debtInstruments = pgTable("debt_instruments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  isin: text("isin").notNull(),
  currency: text("currency").notNull(),
  coupon: decimal("coupon", { precision: 5, scale: 3 }).notNull(),
  maturityDate: timestamp("maturity_date").notNull(),
  principalAmount: decimal("principal_amount", { precision: 15, scale: 2 }).notNull(),
  issuerEntity: text("issuer_entity").notNull(),
  instrumentType: text("instrument_type").notNull(),
});

export const fxRates = pgTable("fx_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  currencyPair: text("currency_pair").notNull(),
  spotRate: decimal("spot_rate", { precision: 10, scale: 6 }).notNull(),
  change: decimal("change", { precision: 8, scale: 6 }).notNull(),
  changePercent: decimal("change_percent", { precision: 5, scale: 2 }).notNull(),
  tenor: text("tenor"),
  forwardRate: decimal("forward_rate", { precision: 10, scale: 6 }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const shareRepurchase = pgTable("share_repurchase", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalAuthorization: decimal("total_authorization", { precision: 15, scale: 2 }).notNull(),
  completedAmount: decimal("completed_amount", { precision: 15, scale: 2 }).notNull(),
  remainingAmount: decimal("remaining_amount", { precision: 15, scale: 2 }).notNull(),
  monthlyExecution: decimal("monthly_execution", { precision: 15, scale: 2 }).notNull(),
  targetCompletionDate: timestamp("target_completion_date").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const marketData = pgTable("market_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dataType: text("data_type").notNull(),
  ticker: text("ticker"),
  value: decimal("value", { precision: 15, scale: 6 }).notNull(),
  currency: text("currency"),
  description: text("description"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const riskControls = pgTable("risk_controls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  controlName: text("control_name").notNull(),
  status: text("status").notNull(),
  category: text("category").notNull(),
  lastReview: timestamp("last_review"),
  nextReview: timestamp("next_review"),
  responsible: text("responsible"),
});

export const automationWorkflows = pgTable("automation_workflows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  isEnabled: boolean("is_enabled").notNull().default(false),
  frequency: text("frequency"),
  lastRun: timestamp("last_run"),
  nextRun: timestamp("next_run"),
});

export const dataConnections = pgTable("data_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull(),
  description: text("description"),
  lastSync: timestamp("last_sync"),
  schema: jsonb("schema"),
});

export const cashForecasts = pgTable("cash_forecasts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  week: integer("week").notNull(),
  forecastDate: timestamp("forecast_date").notNull(),
  projectedCash: decimal("projected_cash", { precision: 15, scale: 2 }).notNull(),
  scenario: text("scenario").notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
});

export const dailyCashFlow = pgTable("daily_cash_flow", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  openingBalance: decimal("opening_balance", { precision: 15, scale: 2 }).notNull(),
  operatingInflows: decimal("operating_inflows", { precision: 15, scale: 2 }).notNull().default('0'),
  operatingOutflows: decimal("operating_outflows", { precision: 15, scale: 2 }).notNull().default('0'),
  investingInflows: decimal("investing_inflows", { precision: 15, scale: 2 }).notNull().default('0'),
  investingOutflows: decimal("investing_outflows", { precision: 15, scale: 2 }).notNull().default('0'),
  financingInflows: decimal("financing_inflows", { precision: 15, scale: 2 }).notNull().default('0'),
  financingOutflows: decimal("financing_outflows", { precision: 15, scale: 2 }).notNull().default('0'),
  endingBalance: decimal("ending_balance", { precision: 15, scale: 2 }).notNull(),
  currency: text("currency").notNull().default('USD'),
  notes: text("notes"),
});

export const cashFlowLineItems = pgTable("cash_flow_line_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dailyCashFlowId: varchar("daily_cash_flow_id").notNull(),
  lineItem: text("line_item").notNull(),
  category: text("category").notNull(), // 'operating', 'investing', 'financing'
  flowType: text("flow_type").notNull(), // 'inflow', 'outflow'
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description"),
  counterparty: text("counterparty"),
  reference: text("reference"),
});

// Insert schemas
export const insertCashPositionSchema = createInsertSchema(cashPositions).omit({
  id: true,
  updatedAt: true,
});

export const insertDebtInstrumentSchema = createInsertSchema(debtInstruments).omit({
  id: true,
});

export const insertFxRateSchema = createInsertSchema(fxRates).omit({
  id: true,
  updatedAt: true,
});

export const insertShareRepurchaseSchema = createInsertSchema(shareRepurchase).omit({
  id: true,
  updatedAt: true,
});

export const insertMarketDataSchema = createInsertSchema(marketData).omit({
  id: true,
  updatedAt: true,
});

export const insertRiskControlSchema = createInsertSchema(riskControls).omit({
  id: true,
});

export const insertAutomationWorkflowSchema = createInsertSchema(automationWorkflows).omit({
  id: true,
});

export const insertDataConnectionSchema = createInsertSchema(dataConnections).omit({
  id: true,
});

export const insertCashForecastSchema = createInsertSchema(cashForecasts).omit({
  id: true,
});

export const insertDailyCashFlowSchema = createInsertSchema(dailyCashFlow).omit({
  id: true,
});

export const insertCashFlowLineItemSchema = createInsertSchema(cashFlowLineItems).omit({
  id: true,
});

// Types
export type CashPosition = typeof cashPositions.$inferSelect;
export type InsertCashPosition = z.infer<typeof insertCashPositionSchema>;

export type DebtInstrument = typeof debtInstruments.$inferSelect;
export type InsertDebtInstrument = z.infer<typeof insertDebtInstrumentSchema>;

export type FxRate = typeof fxRates.$inferSelect;
export type InsertFxRate = z.infer<typeof insertFxRateSchema>;

export type ShareRepurchase = typeof shareRepurchase.$inferSelect;
export type InsertShareRepurchase = z.infer<typeof insertShareRepurchaseSchema>;

export type MarketData = typeof marketData.$inferSelect;
export type InsertMarketData = z.infer<typeof insertMarketDataSchema>;

export type RiskControl = typeof riskControls.$inferSelect;
export type InsertRiskControl = z.infer<typeof insertRiskControlSchema>;

export type AutomationWorkflow = typeof automationWorkflows.$inferSelect;
export type InsertAutomationWorkflow = z.infer<typeof insertAutomationWorkflowSchema>;

export type DataConnection = typeof dataConnections.$inferSelect;
export type InsertDataConnection = z.infer<typeof insertDataConnectionSchema>;

export type CashForecast = typeof cashForecasts.$inferSelect;
export type InsertCashForecast = z.infer<typeof insertCashForecastSchema>;

export type DailyCashFlow = typeof dailyCashFlow.$inferSelect;
export type InsertDailyCashFlow = z.infer<typeof insertDailyCashFlowSchema>;

export type CashFlowLineItem = typeof cashFlowLineItems.$inferSelect;
export type InsertCashFlowLineItem = z.infer<typeof insertCashFlowLineItemSchema>;

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
