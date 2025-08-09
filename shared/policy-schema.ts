import { z } from 'zod';

// Policy Types and Constraints
export const PolicyType = z.enum([
  'HEDGE_COVERAGE',
  'COUNTERPARTY_LIMIT', 
  'REPURCHASE_LIMIT',
  'BLACKOUT_CALENDAR',
  'APPROVAL_THRESHOLD',
  'INVESTMENT_LIMIT',
  'FX_EXPOSURE'
]);

export const PolicyStatus = z.enum(['ACTIVE', 'DRAFT', 'EXPIRED', 'SUPERSEDED']);

export const ComplianceStatus = z.enum(['COMPLIANT', 'BREACH', 'AT_RISK', 'WARNING']);

export const ApprovalLevel = z.enum(['TREASURER', 'CFO', 'BOARD', 'RISK_COMMITTEE']);

// Core Policy Schema
export const policySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: PolicyType,
  status: PolicyStatus,
  version: z.string(),
  effectiveDate: z.string(),
  expiryDate: z.string().optional(),
  approvalLevel: ApprovalLevel,
  description: z.string(),
  
  // Policy-specific constraints
  constraints: z.record(z.any()), // Flexible constraints object
  
  // Metadata
  createdBy: z.string(),
  approvedBy: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  
  // Lineage fields
  sourceSystem: z.string().default('policy_system'),
  ingestTime: z.string(),
  transformVersion: z.string().default('v1.0.0'),
  policyTag: z.string().default('governance_data'),
});

// Hedge Coverage Policy Constraints
export const hedgeCoverageConstraints = z.object({
  currency: z.string(),
  minCoverage: z.number().min(0).max(100), // Percentage
  maxCoverage: z.number().min(0).max(100),
  horizonDays: z.number().min(1),
  instrumentTypes: z.array(z.string()), // ['Forward', 'Option', 'Swap']
});

// Counterparty Limit Constraints
export const counterpartyLimitConstraints = z.object({
  counterpartyId: z.string().optional(),
  counterpartyType: z.string().optional(), // 'Bank', 'Corporation', 'All'
  maxExposure: z.number().min(0),
  currency: z.string(),
  instrumentTypes: z.array(z.string()),
  creditRatingMin: z.string().optional(), // 'AAA', 'AA', etc.
});

// Repurchase Limit Constraints
export const repurchaseLimitConstraints = z.object({
  maxDailyVolume: z.number().min(0),
  maxADTVPercentage: z.number().min(0).max(100), // % of Average Daily Trading Volume
  priceCap: z.number().min(0).optional(), // Maximum price per share
  blackoutDays: z.array(z.string()), // ['earnings-announcement', 'material-news']
  quarterlyLimit: z.number().min(0),
  annualLimit: z.number().min(0),
});

// Blackout Calendar Constraints
export const blackoutCalendarConstraints = z.object({
  eventType: z.string(), // 'earnings', 'material-news', 'insider-trading'
  startDate: z.string(),
  endDate: z.string(),
  affectedActivities: z.array(z.string()), // ['repurchase', 'hedging', 'investment']
  description: z.string(),
});

// Approval Threshold Constraints
export const approvalThresholdConstraints = z.object({
  activityType: z.string(), // 'trade', 'investment', 'repurchase'
  thresholdAmount: z.number().min(0),
  currency: z.string(),
  approvalLevel: ApprovalLevel,
  requiredApprovers: z.number().min(1),
  documentationRequired: z.array(z.string()),
});

// Compliance Breach Schema
export const complianceBreachSchema = z.object({
  id: z.string(),
  policyId: z.string(),
  policyName: z.string(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  status: ComplianceStatus,
  description: z.string(),
  currentValue: z.number().optional(),
  thresholdValue: z.number().optional(),
  exposureAmount: z.number().optional(),
  currency: z.string().optional(),
  detectedAt: z.string(),
  resolvedAt: z.string().optional(),
  affectedEntity: z.string().optional(),
  recommendedAction: z.string().optional(),
});

// Compliance Warning Schema
export const complianceWarningSchema = z.object({
  id: z.string(),
  policyId: z.string(),
  policyName: z.string(),
  type: z.enum(['APPROACHING_LIMIT', 'EXPIRING_POLICY', 'MISSING_HEDGE', 'CONCENTRATION_RISK']),
  description: z.string(),
  currentValue: z.number().optional(),
  warningThreshold: z.number().optional(),
  timeToLimit: z.string().optional(), // ISO duration
  recommendedAction: z.string(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
});

// Required Approval Schema
export const requiredApprovalSchema = z.object({
  id: z.string(),
  activityType: z.string(),
  description: z.string(),
  amount: z.number(),
  currency: z.string(),
  requiredLevel: ApprovalLevel,
  requiredApprovers: z.number(),
  currentApprovers: z.array(z.string()),
  deadline: z.string().optional(),
  documentationRequired: z.array(z.string()),
  riskAssessment: z.string().optional(),
});

// Compliance Sentinel Response Schema
export const complianceSentinelResponse = z.object({
  timestamp: z.string(),
  pageContext: z.string(),
  userAction: z.string().optional(),
  breaches: z.array(complianceBreachSchema),
  warnings: z.array(complianceWarningSchema),
  requiredApprovals: z.array(requiredApprovalSchema),
  overallStatus: ComplianceStatus,
  summary: z.object({
    totalBreaches: z.number(),
    criticalBreaches: z.number(),
    totalWarnings: z.number(),
    pendingApprovals: z.number(),
  }),
});

// Export types
export type Policy = z.infer<typeof policySchema>;
export type HedgeCoverageConstraints = z.infer<typeof hedgeCoverageConstraints>;
export type CounterpartyLimitConstraints = z.infer<typeof counterpartyLimitConstraints>;
export type RepurchaseLimitConstraints = z.infer<typeof repurchaseLimitConstraints>;
export type BlackoutCalendarConstraints = z.infer<typeof blackoutCalendarConstraints>;
export type ApprovalThresholdConstraints = z.infer<typeof approvalThresholdConstraints>;
export type ComplianceBreach = z.infer<typeof complianceBreachSchema>;
export type ComplianceWarning = z.infer<typeof complianceWarningSchema>;
export type RequiredApproval = z.infer<typeof requiredApprovalSchema>;
export type ComplianceSentinelResponse = z.infer<typeof complianceSentinelResponse>;