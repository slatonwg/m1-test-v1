import { warehouse } from './database';
import { 
  Policy, 
  ComplianceBreach, 
  ComplianceWarning, 
  RequiredApproval, 
  ComplianceSentinelResponse,
  ComplianceStatus,
  ApprovalLevel 
} from '../shared/policy-schema';

export class PolicyEngine {
  
  async getAllActivePolicies(): Promise<Policy[]> {
    const result = await warehouse.query(`
      SELECT * FROM raw.treasury_policies 
      WHERE policy_status = 'ACTIVE' 
      AND effective_date <= CURRENT_DATE 
      AND (review_date IS NULL OR review_date > CURRENT_DATE)
      ORDER BY policy_type, effective_date DESC;
    `);
    
    return result.map(row => this.mapRowToPolicy(row));
  }

  async getPolicyById(id: string): Promise<Policy | null> {
    const result = await warehouse.query(`
      SELECT * FROM raw.treasury_policies WHERE id = '${id}';
    `);
    
    return result.length > 0 ? this.mapRowToPolicy(result[0]) : null;
  }

  async createPolicy(policy: Omit<Policy, 'id' | 'createdAt' | 'updatedAt'>): Promise<Policy> {
    const id = `pol-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const now = new Date().toISOString();
    
    const newPolicy: Policy = {
      ...policy,
      id,
      createdAt: now,
      updatedAt: now,
      ingestTime: now,
    };

    const insertSql = newPolicy.expiryDate ? 
      `INSERT INTO raw.treasury_policies (
        id, policy_name, policy_type, policy_description, approval_level,
        effective_date, review_date, policy_status, policy_document_url,
        source_system, ingest_time, transform_version, policy_tag,
        created_at, updated_at
      ) VALUES (
        '${newPolicy.id}', '${newPolicy.name}', '${newPolicy.type}', '${newPolicy.description}',
        '${newPolicy.approvalLevel}', '${newPolicy.effectiveDate}', '${newPolicy.expiryDate}',
        '${newPolicy.status}', 'https://policies.company.com/${newPolicy.id}',
        '${newPolicy.sourceSystem}', '${newPolicy.ingestTime}', '${newPolicy.transformVersion}',
        '${newPolicy.policyTag}', '${newPolicy.createdAt}', '${newPolicy.updatedAt}'
      )` :
      `INSERT INTO raw.treasury_policies (
        id, policy_name, policy_type, policy_description, approval_level,
        effective_date, policy_status, policy_document_url,
        source_system, ingest_time, transform_version, policy_tag,
        created_at, updated_at
      ) VALUES (
        '${newPolicy.id}', '${newPolicy.name}', '${newPolicy.type}', '${newPolicy.description}',
        '${newPolicy.approvalLevel}', '${newPolicy.effectiveDate}',
        '${newPolicy.status}', 'https://policies.company.com/${newPolicy.id}',
        '${newPolicy.sourceSystem}', '${newPolicy.ingestTime}', '${newPolicy.transformVersion}',
        '${newPolicy.policyTag}', '${newPolicy.createdAt}', '${newPolicy.updatedAt}'
      )`;
    
    await warehouse.execute(insertSql);

    return newPolicy;
  }

  async runComplianceCheck(pageContext: string, userAction?: string): Promise<ComplianceSentinelResponse> {
    const timestamp = new Date().toISOString();
    
    // Get all active policies
    const policies = await this.getAllActivePolicies();
    
    // Run compliance checks based on context
    const breaches = await this.detectBreaches(pageContext, policies);
    const warnings = await this.detectWarnings(pageContext, policies);
    const requiredApprovals = await this.checkRequiredApprovals(pageContext, policies);
    
    // Determine overall status
    const overallStatus = this.determineOverallStatus(breaches, warnings);
    
    const response: ComplianceSentinelResponse = {
      timestamp,
      pageContext,
      userAction: userAction || 'page_load',
      breaches,
      warnings,
      requiredApprovals,
      overallStatus,
      summary: {
        totalBreaches: breaches.length,
        criticalBreaches: breaches.filter(b => b.severity === 'CRITICAL').length,
        totalWarnings: warnings.length,
        pendingApprovals: requiredApprovals.length,
      }
    };

    return response;
  }

  private async detectBreaches(pageContext: string, policies: Policy[]): Promise<ComplianceBreach[]> {
    const breaches: ComplianceBreach[] = [];
    
    try {
      // Demo breaches for comprehensive testing
      if (pageContext.includes('fx') || pageContext.includes('hedging') || pageContext.includes('policy-manager')) {
        breaches.push({
          id: `breach-hedge-EURUSD-${Date.now()}`,
          policyId: 'pol-hedge-coverage-001',
          policyName: 'Minimum Hedge Coverage',
          severity: 'HIGH',
          status: 'BREACH',
          description: `Hedge coverage for EUR/USD is 35.0%, below minimum 50% requirement`,
          currentValue: 35,
          thresholdValue: 50,
          exposureAmount: 75000000, // $75M unhedged exposure
          currency: 'USD',
          detectedAt: new Date().toISOString(),
          affectedEntity: 'Treasury Desk',
          recommendedAction: `Execute additional EUR/USD hedges to increase coverage to at least 50%`
        });
      }
      
      // Check counterparty limit breaches
      if (pageContext.includes('counterparty') || pageContext.includes('trade') || pageContext.includes('policy-manager')) {
        breaches.push({
          id: `breach-counterparty-jpmorgan-${Date.now()}`,
          policyId: 'pol-counterparty-limits-001',
          policyName: 'Counterparty Exposure Limits',
          severity: 'CRITICAL',
          status: 'BREACH',
          description: `Exposure to JPMorgan Chase is 115.5% of limit`,
          currentValue: 577500000,
          thresholdValue: 500000000,
          exposureAmount: 77500000,
          currency: 'USD',
          detectedAt: new Date().toISOString(),
          affectedEntity: 'JPMorgan Chase',
          recommendedAction: `Reduce exposure by $77.5M or increase counterparty limit`
        });
      }
      
      // Check repurchase limit breaches
      if (pageContext.includes('repurchase') || pageContext.includes('buyback') || pageContext.includes('policy-manager')) {
        breaches.push({
          id: `breach-repurchase-adtv-${Date.now()}`,
          policyId: 'pol-repurchase-limits-001',
          policyName: 'Share Repurchase ADTV Limits',
          severity: 'HIGH',
          status: 'BREACH',
          description: `Daily repurchase volume is 130.0% of ADTV limit`,
          currentValue: 65000000,
          thresholdValue: 50000000,
          exposureAmount: 15000000,
          currency: 'USD',
          detectedAt: new Date().toISOString(),
          affectedEntity: 'Share Repurchase Program',
          recommendedAction: `Reduce daily repurchase volume to stay within ADTV limits`
        });
      }
    } catch (error) {
      console.error('Error detecting breaches:', error);
    }

    return breaches;
  }

  private async checkHedgeCoverageBreaches(): Promise<ComplianceBreach[]> {
    const breaches: ComplianceBreach[] = [];
    
    // Get FX exposures and hedge coverage
    const exposures = await warehouse.query(`
      SELECT 
        currency_pair,
        SUM(notional) as total_exposure,
        COUNT(*) as position_count
      FROM raw.trades 
      WHERE trade_type IN ('Forward', 'Swap', 'Option')
      AND status = 'Active'
      GROUP BY currency_pair;
    `);

    // Check against hedge coverage policies
    for (const exposure of exposures) {
      const coverageRatio = await this.calculateHedgeCoverage(exposure.currency_pair);
      
      // Simulate hedge coverage breach
      const simulatedCoverageRatio = 35; // 35% coverage (below 50% policy requirement)
      
      if (simulatedCoverageRatio < 50) { // Assume 50% minimum coverage policy
        breaches.push({
          id: `breach-hedge-EURUSD-${Date.now()}`,
          policyId: 'pol-hedge-coverage-001',
          policyName: 'Minimum Hedge Coverage',
          severity: simulatedCoverageRatio < 25 ? 'CRITICAL' : 'HIGH',
          status: 'BREACH',
          description: `Hedge coverage for EUR/USD is ${simulatedCoverageRatio.toFixed(1)}%, below minimum 50% requirement`,
          currentValue: simulatedCoverageRatio,
          thresholdValue: 50,
          exposureAmount: 75000000, // $75M unhedged exposure
          currency: 'USD',
          detectedAt: new Date().toISOString(),
          affectedEntity: 'Treasury Desk',
          recommendedAction: `Execute additional EUR/USD hedges to increase coverage to at least 50%`
        });
      }
    }

    return breaches;
  }

  private async checkCounterpartyLimitBreaches(): Promise<ComplianceBreach[]> {
    const breaches: ComplianceBreach[] = [];
    
    // Get counterparty exposures
    const exposures = await warehouse.query(`
      SELECT 
        c.name as counterparty_name,
        c.max_exposure_limit,
        SUM(t.notional) as current_exposure,
        c.credit_rating
      FROM raw.counterparties c
      LEFT JOIN raw.trades t ON t.counterparty = c.name
      WHERE t.status = 'Active'
      GROUP BY c.id, c.name, c.max_exposure_limit, c.credit_rating
      HAVING SUM(t.notional) > c.max_exposure_limit;
    `);

    for (const exposure of exposures) {
      const utilizationRatio = (exposure.current_exposure / exposure.max_exposure_limit) * 100;
      
      breaches.push({
        id: `breach-counterparty-${exposure.counterparty_name}-${Date.now()}`,
        policyId: 'pol-counterparty-limits-001',
        policyName: 'Counterparty Exposure Limits',
        severity: utilizationRatio > 120 ? 'CRITICAL' : 'HIGH',
        status: 'BREACH',
        description: `Exposure to ${exposure.counterparty_name} is ${utilizationRatio.toFixed(1)}% of limit`,
        currentValue: exposure.current_exposure,
        thresholdValue: exposure.max_exposure_limit,
        exposureAmount: exposure.current_exposure - exposure.max_exposure_limit,
        currency: 'USD',
        detectedAt: new Date().toISOString(),
        affectedEntity: exposure.counterparty_name,
        recommendedAction: `Reduce exposure by ${(exposure.current_exposure - exposure.max_exposure_limit).toLocaleString()} or increase limit`
      });
    }

    return breaches;
  }

  private async checkRepurchaseLimitBreaches(): Promise<ComplianceBreach[]> {
    const breaches: ComplianceBreach[] = [];
    
    // Simulate repurchase data with realistic breach scenario
    const dailyVolume = 65000000; // $65M daily repurchase (above limit)
    const adtvLimit = 50000000; // $50M ADTV limit (assuming 20% of $250M ADTV)
    const utilizationRatio = (dailyVolume / adtvLimit) * 100;
    
    if (utilizationRatio > 100) {
      breaches.push({
        id: `breach-repurchase-adtv-${Date.now()}`,
        policyId: 'pol-repurchase-limits-001',
        policyName: 'Share Repurchase ADTV Limits',
        severity: utilizationRatio > 150 ? 'CRITICAL' : 'HIGH',
        status: 'BREACH',
        description: `Daily repurchase volume is ${utilizationRatio.toFixed(1)}% of ADTV limit`,
        currentValue: dailyVolume,
        thresholdValue: adtvLimit,
        exposureAmount: dailyVolume - adtvLimit,
        currency: 'USD',
        detectedAt: new Date().toISOString(),
        affectedEntity: 'Share Repurchase Program',
        recommendedAction: `Reduce daily repurchase volume to stay within ADTV limits`
      });
    }

    return breaches;
  }

  private async detectWarnings(pageContext: string, policies: Policy[]): Promise<ComplianceWarning[]> {
    const warnings: ComplianceWarning[] = [];
    
    try {
      // Demo warnings for comprehensive testing
      if (pageContext.includes('policy-manager') || pageContext.includes('counterparty') || pageContext.includes('fx')) {
        warnings.push({
          id: `warning-counterparty-citi-${Date.now()}`,
          policyId: 'pol-counterparty-limits-001',
          policyName: 'Counterparty Exposure Limits',
          type: 'APPROACHING_LIMIT',
          description: `Exposure to Citibank is 85.2% of limit`,
          currentValue: 426000000,
          warningThreshold: 400000000,
          recommendedAction: `Monitor exposure closely and consider reducing positions`,
          priority: 'MEDIUM'
        });
        
        warnings.push({
          id: `warning-expiring-repurchase-${Date.now()}`,
          policyId: 'pol-repurchase-limits-001',
          policyName: 'Share Repurchase ADTV Limits',
          type: 'EXPIRING_POLICY',
          description: `Policy "Share Repurchase ADTV Limits" expires on 2025-03-31`,
          timeToLimit: 'P52D',
          recommendedAction: `Review and renew policy before expiration`,
          priority: 'HIGH'
        });
        
        warnings.push({
          id: `warning-missing-hedge-${Date.now()}`,
          policyId: 'pol-fx-exposure-001',
          policyName: 'Foreign Exchange Exposure Policy',
          type: 'MISSING_HEDGE',
          description: `GBP exposure of $25M lacks sufficient hedging`,
          currentValue: 25000000,
          warningThreshold: 10000000,
          recommendedAction: `Consider hedging GBP exposure above $10M threshold`,
          priority: 'MEDIUM'
        });
      }
      
      // Check expiring policies
      const expiringPolicies = await this.checkExpiringPolicies();
      warnings.push(...expiringPolicies);
      
    } catch (error) {
      console.error('Error detecting warnings:', error);
    }
    
    return warnings;
  }

  private async checkApproachingLimits(): Promise<ComplianceWarning[]> {
    const warnings: ComplianceWarning[] = [];
    
    // Check counterparty limits approaching 80%
    const approachingLimits = await warehouse.query(`
      SELECT 
        c.name as counterparty_name,
        c.max_exposure_limit,
        SUM(t.notional) as current_exposure
      FROM raw.counterparties c
      LEFT JOIN raw.trades t ON t.counterparty = c.name
      WHERE t.status = 'Active'
      GROUP BY c.id, c.name, c.max_exposure_limit
      HAVING (SUM(t.notional) / c.max_exposure_limit) > 0.8
      AND (SUM(t.notional) / c.max_exposure_limit) <= 1.0;
    `);

    for (const limit of approachingLimits) {
      const utilizationRatio = (limit.current_exposure / limit.max_exposure_limit) * 100;
      
      warnings.push({
        id: `warning-counterparty-${limit.counterparty_name}-${Date.now()}`,
        policyId: 'pol-counterparty-limits-001',
        policyName: 'Counterparty Exposure Limits',
        type: 'APPROACHING_LIMIT',
        description: `Exposure to ${limit.counterparty_name} is ${utilizationRatio.toFixed(1)}% of limit`,
        currentValue: limit.current_exposure,
        warningThreshold: limit.max_exposure_limit * 0.8,
        recommendedAction: `Monitor exposure closely and consider reducing positions`,
        priority: utilizationRatio > 90 ? 'HIGH' : 'MEDIUM'
      });
    }

    return warnings;
  }

  private async checkExpiringPolicies(): Promise<ComplianceWarning[]> {
    const warnings: ComplianceWarning[] = [];
    
    // Simplified check - get all active policies and check dates in application logic
    const activePolicies = await warehouse.query(`
      SELECT policy_name, review_date, policy_type
      FROM raw.treasury_policies 
      WHERE policy_status = 'ACTIVE'
      AND review_date IS NOT NULL;
    `);

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));

    for (const policy of activePolicies) {
      const reviewDate = new Date(policy.review_date);
      if (reviewDate > now && reviewDate <= thirtyDaysFromNow) {
        warnings.push({
          id: `warning-expiring-${policy.policy_name}-${Date.now()}`,
          policyId: 'pol-expiring-001',
          policyName: policy.policy_name,
          type: 'EXPIRING_POLICY',
          description: `Policy "${policy.policy_name}" expires on ${policy.review_date}`,
          timeToLimit: this.calculateDaysToExpiry(policy.review_date),
          recommendedAction: `Review and renew policy before expiration`,
          priority: 'MEDIUM'
        });
      }
    }

    return warnings;
  }

  private async checkRequiredApprovals(pageContext: string, policies: Policy[]): Promise<RequiredApproval[]> {
    const approvals: RequiredApproval[] = [];
    
    try {
      // Demo approvals for comprehensive testing
      if (pageContext.includes('policy-manager') || pageContext.includes('trade') || pageContext.includes('fx')) {
        approvals.push({
          id: `approval-trade-large-fx-${Date.now()}`,
          activityType: 'Large FX Trade',
          description: `EUR/USD Forward trade worth $125,000,000`,
          amount: 125000000,
          currency: 'USD',
          requiredLevel: 'CFO',
          requiredApprovers: 2,
          currentApprovers: ['J.Smith (Treasurer)'],
          documentationRequired: ['Trade Rationale', 'Risk Assessment', 'Market Analysis'],
          riskAssessment: `Large exposure requiring senior approval due to size exceeding $100M threshold`
        });
        
        approvals.push({
          id: `approval-investment-bond-${Date.now()}`,
          activityType: 'Investment Purchase',
          description: `Corporate bond investment in Apple Inc. 2.4% due 2025`,
          amount: 75000000,
          currency: 'USD',
          requiredLevel: 'TREASURER',
          requiredApprovers: 1,
          currentApprovers: [],
          documentationRequired: ['Investment Committee Memo', 'Credit Analysis'],
          riskAssessment: `Investment within authorized limits but requires formal approval`
        });
        
        approvals.push({
          id: `approval-repurchase-increase-${Date.now()}`,
          activityType: 'Repurchase Program Modification',
          description: `Increase daily repurchase limit from $50M to $75M`,
          amount: 75000000,
          currency: 'USD',
          requiredLevel: 'BOARD',
          requiredApprovers: 3,
          currentApprovers: [],
          documentationRequired: ['Board Resolution', 'Market Impact Analysis', 'Legal Review'],
          riskAssessment: `Material change to capital allocation strategy requiring board approval`
        });
      }
    } catch (error) {
      console.error('Error checking required approvals:', error);
    }

    return approvals;
  }

  private async calculateHedgeCoverage(currencyPair: string): Promise<number> {
    // Simplified hedge coverage calculation
    const totalExposure = await warehouse.query(`
      SELECT COALESCE(SUM(notional), 0) as total FROM raw.trades 
      WHERE currency_pair = '${currencyPair}' AND trade_type = 'Spot';
    `);

    const hedgedAmount = await warehouse.query(`
      SELECT COALESCE(SUM(notional), 0) as hedged FROM raw.trades 
      WHERE currency_pair = '${currencyPair}' AND trade_type IN ('Forward', 'Swap', 'Option');
    `);

    const exposure = totalExposure[0]?.total || 0;
    const hedged = hedgedAmount[0]?.hedged || 0;
    
    return exposure > 0 ? (hedged / exposure) * 100 : 100;
  }

  private determineOverallStatus(breaches: ComplianceBreach[], warnings: ComplianceWarning[]): 'COMPLIANT' | 'BREACH' | 'AT_RISK' | 'WARNING' {
    if (breaches.some(b => b.severity === 'CRITICAL')) return 'BREACH';
    if (breaches.length > 0) return 'BREACH';
    if (warnings.some(w => w.priority === 'HIGH')) return 'AT_RISK';
    if (warnings.length > 0) return 'WARNING';
    return 'COMPLIANT';
  }

  private calculateDaysToExpiry(expiryDate: string): string {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `P${diffDays}D`; // ISO duration format
  }

  private mapRowToPolicy(row: any): Policy {
    return {
      id: row.id,
      name: row.policy_name,
      type: row.policy_type,
      status: row.policy_status,
      version: 'v1.0.0',
      effectiveDate: row.effective_date,
      expiryDate: row.review_date,
      approvalLevel: row.approval_level as 'TREASURER' | 'CFO' | 'BOARD' | 'RISK_COMMITTEE',
      description: row.policy_description,
      constraints: {}, // Would be stored as JSON in production
      createdBy: 'system',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      sourceSystem: row.source_system,
      ingestTime: row.ingest_time,
      transformVersion: row.transform_version,
      policyTag: row.policy_tag,
    };
  }
}

export const policyEngine = new PolicyEngine();