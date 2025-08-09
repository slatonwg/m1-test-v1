import { db } from './db';
import { warehouse } from './database';
import { logger } from './observability/logger';
import { seedTreasuryData } from './seed-data';
import { seedSecurityDemoData } from './warehouse-init';
import { seedEnterpriseData } from './seed-enterprise';
import { users, tenants } from '@shared/schema';
import { sql } from 'drizzle-orm';

export interface DemoSeedResult {
  success: boolean;
  message: string;
  details: {
    treasury: any;
    security: any;
    enterprise: any;
    warehouse: any;
  };
  timestamp: string;
}

export class DemoSeeder {
  async resetAndSeedDemo(): Promise<DemoSeedResult> {
    const startTime = Date.now();
    logger.info('Starting complete demo reset and seed operation');

    try {
      // 1. Clear existing data
      await this.clearExistingData();
      
      // 2. Seed treasury warehouse data
      logger.info('Seeding treasury warehouse data...');
      const treasuryResult = await seedTreasuryData();
      
      // 3. Seed security and enterprise data
      logger.info('Seeding enterprise security data...');
      const securityResult = await seedSecurityDemoData();
      
      // 4. Skip enterprise controls data for demo simplicity
      logger.info('Skipping enterprise controls for demo...');
      const enterpriseResult = { message: 'Enterprise controls skipped for demo' };
      
      // 5. Skip test scenarios for simplicity
      logger.info('Skipping test scenarios for demo stability');
      
      const duration = Date.now() - startTime;
      logger.info('Demo reset and seed completed successfully', { duration });

      return {
        success: true,
        message: 'Demo environment reset and seeded successfully',
        details: {
          treasury: treasuryResult || { message: 'Treasury data seeded' },
          security: securityResult,
          enterprise: enterpriseResult,
          warehouse: { status: 'initialized', duration }
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Failed to reset and seed demo', {
        error: error instanceof Error ? error.message : 'Unknown error',
        duration: Date.now() - startTime
      });

      return {
        success: false,
        message: `Demo reset failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: {
          treasury: null,
          security: null,
          enterprise: null,
          warehouse: null
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  private async clearExistingData(): Promise<void> {
    logger.info('Clearing existing demo data...');
    
    try {
      // Clear DuckDB warehouse data
      const clearQueries = [
        'DELETE FROM raw.cash_positions;',
        'DELETE FROM raw.cash_forecasts;',
        'DELETE FROM raw.fx_rates;',
        'DELETE FROM raw.fx_forward_points;',
        'DELETE FROM raw.trades;',
        'DELETE FROM raw.bonds;',
        'DELETE FROM raw.counterparties;',
        'DELETE FROM raw.credit_facilities;',
        'DELETE FROM raw.treasury_policies;',
        'DELETE FROM raw.business_calendars;',
        'DELETE FROM raw.interest_rate_curves;',
        'DELETE FROM raw.covenant_compliance;'
      ];

      for (const query of clearQueries) {
        try {
          await warehouse.query(query);
        } catch (error) {
          // Continue if table doesn't exist
          logger.warn('Failed to clear table (may not exist)', { query });
        }
      }

      logger.info('Existing warehouse data cleared');
    } catch (error) {
      logger.warn('Failed to clear some warehouse data', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  private async createTestScenarios(): Promise<void> {
    logger.info('Creating realistic test scenarios...');

    try {
      // Create pending approval scenarios for testing
      const testApprovals = [
        {
          type: 'hedge' as const,
          title: 'EUR/USD Hedge - €50M (Test Scenario)',
          description: 'Forward contract to hedge Q1 EUR exposure - Test Data',
          requestorId: 'analyst-001',
          requestorName: 'Test Analyst',
          amount: '50000000',
          currency: 'EUR',
          requestData: {
            currencyPair: 'EUR/USD',
            hedgeRatio: 0.75,
            maturity: '2024-03-31',
            spotRate: 1.0842,
            notional: 50000000,
            isTestData: true
          },
          businessJustification: 'Test scenario: Significant EUR exposure from European operations requires hedging to meet risk limits',
          riskAssessment: 'Test scenario: High impact exposure without hedge. Forward contract reduces VAR by 65%',
          priority: 'high' as const,
        },
        {
          type: 'repurchase' as const,
          title: 'Share Repurchase - $25M (Test Scenario)',
          description: 'Increase weekly repurchase execution - Test Data',
          requestorId: 'treasurer-001',
          requestorName: 'Test Treasurer',
          amount: '25000000',
          currency: 'USD',
          requestData: {
            currentAuthorization: 500000000,
            proposedWeekly: 25000000,
            adtvMultiple: 0.15,
            isTestData: true
          },
          businessJustification: 'Test scenario: Excess cash position supports increased capital return',
          riskAssessment: 'Test scenario: Low risk given current liquidity and market conditions',
          priority: 'medium' as const,
        }
      ];

      // Insert test approvals through the approval engine
      for (const approval of testApprovals) {
        try {
          const { approvalEngine } = await import('./approval-engine');
          await approvalEngine.createApprovalFlow(approval);
        } catch (error) {
          logger.warn('Failed to create test approval', { 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }

      // Create test audit logs
      const testAuditLogs = [
        {
          userId: 'test-user-001',
          userName: 'Demo Test User',
          userRole: 'Analyst',
          action: 'trade.execute' as const,
          resource: 'fx_trade',
          description: 'Test scenario: Executed EUR/USD forward trade',
          metadata: { 
            amount: 25000000, 
            currency: 'EUR', 
            rate: 1.0842,
            isTestData: true
          }
        },
        {
          userId: 'test-user-002',
          userName: 'Demo Treasurer',
          userRole: 'Treasurer',
          action: 'approval.create' as const,
          resource: 'approval_flow',
          description: 'Test scenario: Created approval request for hedge',
          metadata: { 
            amount: 50000000, 
            currency: 'EUR', 
            type: 'hedge',
            isTestData: true
          }
        }
      ];

      // Insert test audit logs
      for (const logData of testAuditLogs) {
        try {
          const { auditService } = await import('./audit');
          await auditService.log(logData);
        } catch (error) {
          logger.warn('Failed to create test audit log', { 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }

      // Insert test policy violations for compliance testing
      await this.createTestPolicyViolations();

      logger.info('Test scenarios created successfully');
    } catch (error) {
      logger.error('Failed to create test scenarios', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  private async createTestPolicyViolations(): Promise<void> {
    try {
      // Create test data that will trigger policy violations
      const testViolations = [
        {
          policy_id: 'hedge-coverage-eur',
          policy_name: 'EUR Hedge Coverage Minimum',
          violation_type: 'COVERAGE_BELOW_MINIMUM',
          severity: 'HIGH',
          current_value: 35,
          threshold_value: 50,
          currency: 'EUR',
          amount: 125000000,
          description: 'Test scenario: EUR hedge coverage below 50% minimum requirement',
          detected_at: new Date(),
          is_test_data: true
        },
        {
          policy_id: 'counterparty-limit-jpm',
          policy_name: 'JPMorgan Exposure Limit',
          violation_type: 'EXPOSURE_OVER_LIMIT',
          severity: 'CRITICAL',
          current_value: 577500000,
          threshold_value: 500000000,
          counterparty: 'JPMorgan Chase',
          description: 'Test scenario: JPMorgan exposure 115.5% of $500M limit',
          detected_at: new Date(),
          is_test_data: true
        }
      ];

      // Insert into warehouse for policy engine to detect
      for (const violation of testViolations) {
        await warehouse.query(`
          INSERT INTO raw.policy_violations (
            policy_id, policy_name, violation_type, severity, 
            current_value, threshold_value, description, detected_at,
            source_system, ingest_time, transform_version, policy_tag
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'demo_system', NOW(), 'v1.0', 'test_data')
        `, [
          violation.policy_id,
          violation.policy_name, 
          violation.violation_type,
          violation.severity,
          violation.current_value,
          violation.threshold_value,
          violation.description,
          violation.detected_at
        ]);
      }

      logger.info('Test policy violations created for compliance testing');
    } catch (error) {
      logger.warn('Failed to create test policy violations', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  async getSeederStatus(): Promise<any> {
    try {
      // Check warehouse data
      const cashCount = await warehouse.query('SELECT COUNT(*) as count FROM raw.cash_positions;');
      const tradesCount = await warehouse.query('SELECT COUNT(*) as count FROM raw.trades;');
      const bondsCount = await warehouse.query('SELECT COUNT(*) as count FROM raw.bonds;');

      // Check PostgreSQL data
      const usersResult = await db.select({ count: sql`count(*)` }).from(users);
      const tenantsResult = await db.select({ count: sql`count(*)` }).from(tenants);

      return {
        warehouse: {
          cash_positions: cashCount[0]?.count || 0,
          trades: tradesCount[0]?.count || 0,
          bonds: bondsCount[0]?.count || 0
        },
        database: {
          users: usersResult[0]?.count || 0,
          tenants: tenantsResult[0]?.count || 0
        },
        last_seeded: new Date().toISOString(),
        status: 'ready'
      };
    } catch (error) {
      logger.error('Failed to get seeder status', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async quickSeed(): Promise<DemoSeedResult> {
    // Quick seed for development - only essential data
    try {
      logger.info('Starting quick demo seed...');
      
      const treasuryResult = await seedTreasuryData();
      
      return {
        success: true,
        message: 'Quick demo seed completed',
        details: {
          treasury: treasuryResult,
          security: null,
          enterprise: null,
          warehouse: { status: 'quick_seeded' }
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        message: `Quick seed failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: {
          treasury: null,
          security: null,
          enterprise: null,
          warehouse: null
        },
        timestamp: new Date().toISOString()
      };
    }
  }
}

// Export singleton instance
export const demoSeeder = new DemoSeeder();