import { db } from './db';
import { tenants, users } from '@shared/schema';
import { logger } from './observability/logger';

export async function initializeEnterpriseTenant() {
  try {
    logger.info('Initializing enterprise tenant configuration');

    // Create default enterprise tenant
    const defaultTenant = {
      id: 'enterprise-001',
      name: 'Enterprise Treasury',
      domain: 'treasury.company.com',
      ssoEnabled: true,
      ssoProvider: 'workos',
      ssoConnectionId: process.env.WORKOS_CONNECTION_ID || 'conn_enterprise',
      scimEnabled: true,
      scimToken: process.env.SCIM_TOKEN || 'scim_token_placeholder',
      settings: {
        timezone: 'America/New_York',
        baseCurrency: 'USD',
        reportingFrequency: 'daily',
        complianceLevel: 'SOX',
        dataRetention: '7_years'
      },
      isActive: true,
      createdAt: new Date()
    };

    // Insert tenant if not exists
    await db.insert(tenants).values(defaultTenant).onConflictDoNothing();

    // Create demo enterprise users
    const enterpriseUsers = [
      {
        id: 'user-admin-001',
        username: 'admin',
        password: 'demo-password-hash', // Demo password for SSO users
        email: 'admin@treasury.company.com',
        firstName: 'Treasury',
        lastName: 'Administrator',
        tenantId: 'enterprise-001',
        role: 'Admin',
        department: 'Treasury',
        isActive: true,
        ssoProviderId: 'workos',
        ssoUserId: 'user_workos_admin',
        createdAt: new Date()
      },
      {
        id: 'user-treasurer-001',
        username: 'treasurer',
        password: 'demo-password-hash',
        email: 'treasurer@treasury.company.com',
        firstName: 'Chief',
        lastName: 'Treasurer',
        tenantId: 'enterprise-001',
        role: 'Treasurer',
        department: 'Treasury',
        isActive: true,
        ssoProviderId: 'workos',
        ssoUserId: 'user_workos_treasurer',
        createdAt: new Date()
      },
      {
        id: 'user-analyst-001',
        username: 'analyst',
        password: 'demo-password-hash',
        email: 'analyst@treasury.company.com',
        firstName: 'Senior',
        lastName: 'Analyst',
        tenantId: 'enterprise-001',
        role: 'Analyst',
        department: 'Treasury',
        isActive: true,
        ssoProviderId: 'workos',
        ssoUserId: 'user_workos_analyst',
        createdAt: new Date()
      }
    ];

    // Insert users if not exists
    for (const user of enterpriseUsers) {
      await db.insert(users).values(user).onConflictDoNothing();
    }

    logger.info('Enterprise tenant configuration initialized', {
      tenantId: defaultTenant.id,
      userCount: enterpriseUsers.length,
      ssoEnabled: defaultTenant.ssoEnabled,
      scimEnabled: defaultTenant.scimEnabled
    });

    return {
      tenant: defaultTenant,
      users: enterpriseUsers
    };

  } catch (error) {
    logger.error('Failed to initialize enterprise tenant', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}

export async function seedSecurityDemoData() {
  try {
    logger.info('Seeding enterprise security demo data');

    // Initialize enterprise tenant
    const { tenant, users } = await initializeEnterpriseTenant();

    logger.info('Enterprise security demo data seeded successfully', {
      tenantId: tenant.id,
      userCount: users.length
    });

    return {
      message: 'Enterprise security demo data seeded successfully',
      tenant: tenant.id,
      users: users.length
    };

  } catch (error) {
    logger.error('Failed to seed security demo data', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    throw error;
  }
}