import { z } from 'zod';

// AI Agent Schemas for Hedgehog, Market Scout, and Compliance Sentinel

// Hedgehog (Orchestrator) Schemas
export const HedgehogRequestSchema = z.object({
  task: z.string(),
  context: z.object({
    pageContext: z.string(),
    userAction: z.string().optional(),
    treasuryData: z.record(z.any()).optional(),
  }),
  preferences: z.object({
    riskTolerance: z.enum(['conservative', 'moderate', 'aggressive']).default('moderate'),
    timeHorizon: z.enum(['short', 'medium', 'long']).default('medium'),
    prioritizeCompliance: z.boolean().default(true),
  }).optional(),
});

export const HedgehogResponseSchema = z.object({
  recommendations: z.array(z.object({
    id: z.string(),
    type: z.enum(['hedge', 'trade', 'policy', 'analysis']),
    title: z.string(),
    description: z.string(),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
    reasoning: z.string(),
    estimatedImpact: z.string(),
    requiredApprovals: z.array(z.string()),
    riskAssessment: z.string(),
    dryRunAvailable: z.boolean(),
  })),
  marketInsights: z.array(z.string()),
  complianceAlerts: z.array(z.string()),
  suggestedActions: z.array(z.object({
    action: z.string(),
    timeline: z.string(),
    rationale: z.string(),
  })),
  citations: z.array(z.object({
    source: z.string(),
    policyVersion: z.string().optional(),
    section: z.string().optional(),
    relevantText: z.string(),
  })),
});

// Market Scout Schemas
export const MarketScoutRequestSchema = z.object({
  analysisType: z.enum(['rates', 'credit', 'fx', 'equity', 'macro']),
  timeframe: z.enum(['intraday', 'daily', 'weekly', 'monthly']),
  markets: z.array(z.string()),
  includeRecap: z.boolean().default(false),
});

export const MarketScoutResponseSchema = z.object({
  summary: z.string(),
  keyMovers: z.array(z.object({
    asset: z.string(),
    change: z.number(),
    changePercent: z.number(),
    driver: z.string(),
    significance: z.enum(['low', 'medium', 'high']),
  })),
  marketThemes: z.array(z.string()),
  outlook: z.object({
    shortTerm: z.string(),
    mediumTerm: z.string(),
    keyRisks: z.array(z.string()),
    opportunities: z.array(z.string()),
  }),
  relevantPolicies: z.array(z.string()),
  citations: z.array(z.object({
    source: z.string(),
    timestamp: z.string(),
    relevantText: z.string(),
  })),
});

// Compliance Sentinel Enhanced Schemas
export const ComplianceSentinelRequestSchema = z.object({
  action: z.object({
    type: z.enum(['propose_hedge', 'submit_repurchase', 'modify_policy', 'execute_trade']),
    details: z.record(z.any()),
    amount: z.number().optional(),
    currency: z.string().optional(),
  }),
  dryRun: z.boolean().default(true),
  includeDocumentReferences: z.boolean().default(true),
});

export const ComplianceSentinelResponseSchema = z.object({
  approved: z.boolean(),
  violations: z.array(z.object({
    policyId: z.string(),
    policyName: z.string(),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
    violation: z.string(),
    recommendation: z.string(),
  })),
  requiredApprovals: z.array(z.object({
    level: z.enum(['trader', 'desk_head', 'treasurer', 'cfo', 'board']),
    reason: z.string(),
    documentation: z.array(z.string()),
  })),
  riskMetrics: z.object({
    estimatedExposure: z.number(),
    valueAtRisk: z.number(),
    stressTestResult: z.string(),
  }),
  documentReferences: z.array(z.object({
    documentTitle: z.string(),
    section: z.string(),
    policyVersion: z.string(),
    relevantText: z.string(),
    lastUpdated: z.string(),
  })),
  recommendation: z.string(),
});

// Dry Run Schemas
export const DryRunRequestSchema = z.object({
  actionType: z.enum(['propose_hedge', 'submit_repurchase_plan', 'modify_policy']),
  parameters: z.record(z.any()),
  scenario: z.object({
    marketConditions: z.record(z.number()).optional(),
    timeHorizon: z.string().optional(),
    confidenceLevel: z.number().min(0).max(1).default(0.95),
  }).optional(),
});

export const DryRunResponseSchema = z.object({
  success: z.boolean(),
  estimatedOutcomes: z.object({
    expectedReturn: z.number().optional(),
    expectedRisk: z.number().optional(),
    costEstimate: z.number().optional(),
    timeToComplete: z.string(),
  }),
  scenarioAnalysis: z.array(z.object({
    scenario: z.string(),
    probability: z.number(),
    outcome: z.string(),
    impact: z.string(),
  })),
  complianceCheck: z.object({
    compliant: z.boolean(),
    warnings: z.array(z.string()),
    requiredApprovals: z.array(z.string()),
  }),
  recommendation: z.string(),
});

// Document Vault RAG Schemas
export const DocumentQuerySchema = z.object({
  query: z.string(),
  documentTypes: z.array(z.enum(['policy', 'agreement', 'procedure', 'guideline'])).optional(),
  includeVersionHistory: z.boolean().default(false),
  maxResults: z.number().min(1).max(20).default(5),
});

export const DocumentSearchResultSchema = z.object({
  documents: z.array(z.object({
    id: z.string(),
    title: z.string(),
    type: z.enum(['policy', 'agreement', 'procedure', 'guideline']),
    version: z.string(),
    lastUpdated: z.string(),
    relevanceScore: z.number(),
    excerpt: z.string(),
    fullPath: z.string(),
  })),
  totalResults: z.number(),
  query: z.string(),
  searchTime: z.number(),
});

// Types
export type HedgehogRequest = z.infer<typeof HedgehogRequestSchema>;
export type HedgehogResponse = z.infer<typeof HedgehogResponseSchema>;
export type MarketScoutRequest = z.infer<typeof MarketScoutRequestSchema>;
export type MarketScoutResponse = z.infer<typeof MarketScoutResponseSchema>;
export type ComplianceSentinelRequest = z.infer<typeof ComplianceSentinelRequestSchema>;
export type ComplianceSentinelResponse = z.infer<typeof ComplianceSentinelResponseSchema>;
export type DryRunRequest = z.infer<typeof DryRunRequestSchema>;
export type DryRunResponse = z.infer<typeof DryRunResponseSchema>;
export type DocumentQuery = z.infer<typeof DocumentQuerySchema>;
export type DocumentSearchResult = z.infer<typeof DocumentSearchResultSchema>;