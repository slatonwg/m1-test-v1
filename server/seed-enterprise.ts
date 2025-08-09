import { db } from './db';
import { users, rbacPolicies, approvalFlows, approvalSteps, auditLogs } from '@shared/schema';
import { rbacService } from './rbac';
import { auditService } from './audit';
import { approvalEngine } from './approval-engine';

export async function seedEnterpriseData() {
  try {
    console.log('🌱 Seeding enterprise control data...');

    // Create demo users
    const demoUsers = [
      {
        id: 'admin-001',
        username: 'admin',
        email: 'admin@company.com',
        passwordHash: 'hashed-password', // In real app, properly hash
        role: 'Admin' as const,
        firstName: 'Alice',
        lastName: 'Admin',
        department: 'IT',
        isActive: true,
      },
      {
        id: 'treasurer-001',
        username: 'treasurer',
        email: 'treasurer@company.com',
        passwordHash: 'hashed-password',
        role: 'Treasurer' as const,
        firstName: 'Bob',
        lastName: 'Treasurer',
        department: 'Treasury',
        isActive: true,
      },
      {
        id: 'analyst-001',
        username: 'analyst',
        email: 'analyst@company.com',
        passwordHash: 'hashed-password',
        role: 'Analyst' as const,
        firstName: 'Carol',
        lastName: 'Analyst',
        department: 'Treasury',
        isActive: true,
      },
      {
        id: 'viewer-001',
        username: 'viewer',
        email: 'viewer@company.com',
        passwordHash: 'hashed-password',
        role: 'Viewer' as const,
        firstName: 'David',
        lastName: 'Viewer',
        department: 'Finance',
        isActive: true,
      },
    ];

    // Insert users
    for (const user of demoUsers) {
      await db.insert(users).values(user).onConflictDoNothing();
    }

    // Initialize RBAC service
    await rbacService.initialize();

    // Create demo approval flows
    const demoApprovals = [
      {
        type: 'hedge' as const,
        title: 'EUR/USD Hedge - $75M',
        description: 'Forward contract to hedge EUR exposure for Q1 2024',
        requestorId: 'analyst-001',
        requestorName: 'Carol Analyst',
        amount: '75000000',
        currency: 'USD',
        requestData: {
          currencyPair: 'EUR/USD',
          hedgeRatio: 0.75,
          maturity: '2024-03-31',
          spotRate: 1.0842
        },
        businessJustification: 'Significant EUR exposure from European operations requires hedging to meet risk limits',
        riskAssessment: 'High impact exposure without hedge. Forward contract reduces VAR by 65%',
        priority: 'high' as const,
      },
      {
        type: 'repurchase' as const,
        title: 'Share Repurchase Program - $100M',
        description: 'Increase monthly repurchase execution to $100M',
        requestorId: 'treasurer-001',
        requestorName: 'Bob Treasurer',
        amount: '100000000',
        currency: 'USD',
        requestData: {
          currentAuthorization: 3000000000,
          proposedMonthly: 100000000,
          adtvMultiple: 0.15
        },
        businessJustification: 'Excess cash position and strong balance sheet support increased capital return',
        riskAssessment: 'Low risk given current liquidity position and market conditions',
        priority: 'medium' as const,
      },
      {
        type: 'policy' as const,
        title: 'Update Counterparty Limits',
        description: 'Increase JPMorgan exposure limit to $750M',
        requestorId: 'treasurer-001',
        requestorName: 'Bob Treasurer',
        requestData: {
          counterparty: 'JPMorgan Chase',
          currentLimit: 500000000,
          proposedLimit: 750000000,
          utilization: 0.92
        },
        businessJustification: 'Increased trading volume and strong credit rating support higher limit',
        riskAssessment: 'Medium risk - concentration with single counterparty',
        priority: 'medium' as const,
      }
    ];

    for (const approval of demoApprovals) {
      await approvalEngine.createApprovalFlow(approval);
    }

    // Initialize audit service
    await auditService.initialize();

    // Create demo audit logs
    const demoAuditLogs = [
      {
        userId: 'admin-001',
        userName: 'Alice Admin',
        userRole: 'Admin',
        action: 'user.login' as const,
        resource: 'system',
        description: 'User logged into treasury system',
        metadata: { loginMethod: 'sso', ip: '192.168.1.100' }
      },
      {
        userId: 'treasurer-001',
        userName: 'Bob Treasurer',
        userRole: 'Treasurer',
        action: 'approval.create' as const,
        resource: 'approval_flow',
        description: 'Created approval request for share repurchase program',
        metadata: { amount: 100000000, currency: 'USD', type: 'repurchase' }
      },
      {
        userId: 'analyst-001',
        userName: 'Carol Analyst',
        userRole: 'Analyst',
        action: 'trade.execute' as const,
        resource: 'trade',
        description: 'Executed FX forward trade EUR/USD',
        metadata: { amount: 25000000, currency: 'EUR', rate: 1.0842 }
      },
      {
        userId: 'admin-001',
        userName: 'Alice Admin',
        userRole: 'Admin',
        action: 'policy.update' as const,
        resource: 'treasury_policy',
        description: 'Updated counterparty exposure limits',
        metadata: { counterparty: 'Goldman Sachs', oldLimit: 400000000, newLimit: 500000000 }
      }
    ];

    for (const logData of demoAuditLogs) {
      await auditService.log(logData);
    }

    console.log('✅ Enterprise control data seeded successfully');
    return {
      users: demoUsers.length,
      approvals: demoApprovals.length,
      auditLogs: demoAuditLogs.length
    };

  } catch (error) {
    console.error('❌ Failed to seed enterprise data:', error);
    throw error;
  }
}