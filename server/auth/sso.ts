import { WorkOS } from '@workos-inc/node';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../observability/logger';
import { db } from '../db';
import { users, tenants } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Initialize WorkOS (optional for demo)
let workos: WorkOS | null = null;
let clientId = '';

try {
  if (process.env.WORKOS_API_KEY) {
    workos = new WorkOS(process.env.WORKOS_API_KEY);
    clientId = process.env.WORKOS_CLIENT_ID || '';
    logger.info('WorkOS initialized with API key');
  } else {
    logger.warn('WorkOS API key not provided - SSO functionality will be limited to demo mode');
  }
} catch (error) {
  logger.error('Failed to initialize WorkOS', { 
    error: error instanceof Error ? error.message : 'Unknown error' 
  });
}

export interface SSOUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  role: string;
  permissions: string[];
}

// SSO Configuration
export class SSOManager {
  private jwtSecret: string;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
  }

  // Generate authorization URL for SSO login
  generateAuthURL(tenantId: string, redirectURI: string): string {
    try {
      if (!workos) {
        // Demo mode - return a placeholder URL
        const demoURL = `https://demo-sso.treasury.company.com/auth?tenant=${tenantId}&redirect=${encodeURIComponent(redirectURI)}`;
        logger.info('Demo SSO authorization URL generated', { tenantId, redirectURI });
        return demoURL;
      }

      const authorizationURL = workos.sso.getAuthorizationURL({
        connection: tenantId, // WorkOS connection ID
        clientId,
        redirectURI,
        state: JSON.stringify({ tenantId, timestamp: Date.now() })
      });

      logger.info('SSO authorization URL generated', { tenantId, redirectURI });
      return authorizationURL;
    } catch (error) {
      logger.error('Failed to generate SSO authorization URL', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId 
      });
      throw error;
    }
  }

  // Handle SSO callback and exchange code for user profile
  async handleSSOCallback(code: string, state: string): Promise<{ user: SSOUser; token: string }> {
    try {
      if (!workos) {
        // Demo mode - create a demo user
        const stateData = JSON.parse(state);
        const tenantId = stateData.tenantId;
        
        const demoProfile = {
          id: 'demo_user_' + code.substring(0, 8),
          email: 'demo@treasury.company.com',
          first_name: 'Demo',
          last_name: 'User',
          connection_id: 'demo_connection'
        };

        const user = await this.getOrCreateUser(demoProfile, tenantId);
        const token = this.generateJWT(user);

        logger.info('Demo SSO login successful', {
          userId: user.id,
          email: user.email,
          tenantId: user.tenantId
        });

        return { user, token };
      }

      // Exchange authorization code for profile
      const profile = await workos.sso.getProfile({
        code,
        clientId
      });

      // Parse state to get tenant information
      const stateData = JSON.parse(state);
      const tenantId = stateData.tenantId;

      // Get or create user in database
      const user = await this.getOrCreateUser(profile, tenantId);

      // Generate JWT token
      const token = this.generateJWT(user);

      logger.info('SSO login successful', {
        userId: user.id,
        email: user.email,
        tenantId: user.tenantId
      });

      return { user, token };
    } catch (error) {
      logger.error('SSO callback failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        code: code.substring(0, 10) + '...' // Log partial code for debugging
      });
      throw error;
    }
  }

  // Get or create user from SSO profile
  private async getOrCreateUser(profile: any, tenantId: string): Promise<SSOUser> {
    try {
      // Check if user exists
      const existingUser = await db.select()
        .from(users)
        .where(eq(users.email, profile.email))
        .limit(1);

      if (existingUser.length > 0) {
        const user = existingUser[0];
        
        // Update last login
        await db.update(users)
          .set({ 
            lastLogin: new Date(),
            firstName: profile.first_name || user.firstName,
            lastName: profile.last_name || user.lastName
          })
          .where(eq(users.id, user.id));

        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName || profile.first_name,
          lastName: user.lastName || profile.last_name,
          tenantId: user.tenantId || tenantId,
          role: user.role,
          permissions: await this.getUserPermissions(user.role)
        };
      } else {
        // Create new user
        const newUser = {
          id: crypto.randomUUID(),
          email: profile.email,
          username: profile.email.split('@')[0],
          passwordHash: '', // SSO users don't need passwords
          firstName: profile.first_name || '',
          lastName: profile.last_name || '',
          tenantId,
          role: 'Viewer' as const, // Default role for new SSO users
          isActive: true,
          lastLogin: new Date(),
          createdAt: new Date(),
          ssoProviderId: profile.connection_id,
          ssoUserId: profile.id
        };

        await db.insert(users).values(newUser);

        logger.info('New SSO user created', {
          userId: newUser.id,
          email: newUser.email,
          tenantId
        });

        return {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          tenantId,
          role: newUser.role,
          permissions: await this.getUserPermissions(newUser.role)
        };
      }
    } catch (error) {
      logger.error('Failed to get or create SSO user', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email: profile.email
      });
      throw error;
    }
  }

  // Generate JWT token for authenticated user
  generateJWT(user: SSOUser): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      permissions: user.permissions,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    };

    return jwt.sign(payload, this.jwtSecret);
  }

  // Get user permissions based on role
  private async getUserPermissions(role: string): Promise<string[]> {
    // This should integrate with your RBAC system
    const rolePermissions: Record<string, string[]> = {
      'Admin': [
        'view-cash', 'view-fx', 'view-debt', 'view-repurchase', 'view-policies', 'view-reports',
        'approve-hedge', 'approve-trade', 'approve-repurchase', 'approve-policy',
        'execute-hedge', 'execute-trade', 'execute-repurchase',
        'edit-policy', 'create-policy', 'delete-policy',
        'admin-users', 'admin-system'
      ],
      'Treasurer': [
        'view-cash', 'view-fx', 'view-debt', 'view-repurchase', 'view-policies', 'view-reports',
        'approve-hedge', 'approve-trade', 'approve-repurchase', 'approve-policy',
        'execute-hedge', 'execute-trade', 'execute-repurchase',
        'edit-policy', 'create-policy'
      ],
      'Analyst': [
        'view-cash', 'view-fx', 'view-debt', 'view-repurchase', 'view-policies', 'view-reports',
        'execute-hedge', 'execute-trade'
      ],
      'Viewer': [
        'view-cash', 'view-fx', 'view-debt', 'view-repurchase', 'view-policies', 'view-reports'
      ]
    };

    return rolePermissions[role] || [];
  }

  // Verify and decode JWT token
  verifyJWT(token: string): SSOUser | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      return {
        id: decoded.sub,
        email: decoded.email,
        firstName: '',
        lastName: '',
        tenantId: decoded.tenantId,
        role: decoded.role,
        permissions: decoded.permissions
      };
    } catch (error) {
      logger.warn('JWT verification failed', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return null;
    }
  }
}

// SCIM provisioning endpoints
export class SCIMManager {
  // Get all users for a tenant (SCIM 2.0 Users endpoint)
  async getUsers(tenantId: string, startIndex = 1, count = 100): Promise<any> {
    try {
      const offset = Math.max(0, startIndex - 1);
      const usersResult = await db.select()
        .from(users)
        .where(eq(users.tenantId, tenantId))
        .limit(count)
        .offset(offset);

      const totalResults = usersResult.length; // In production, get actual count

      const scimUsers = usersResult.map(user => ({
        id: user.id,
        userName: user.username,
        name: {
          givenName: user.firstName,
          familyName: user.lastName
        },
        emails: [{
          value: user.email,
          primary: true
        }],
        active: user.isActive,
        groups: [user.role],
        meta: {
          resourceType: 'User',
          created: user.createdAt,
          lastModified: user.updatedAt || user.createdAt
        }
      }));

      return {
        schemas: ['urn:ietf:params:scim:api:messages:2.0:ListResponse'],
        totalResults,
        startIndex,
        itemsPerPage: count,
        Resources: scimUsers
      };
    } catch (error) {
      logger.error('SCIM getUsers failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId
      });
      throw error;
    }
  }

  // Create user via SCIM
  async createUser(tenantId: string, scimUser: any): Promise<any> {
    try {
      const newUser = {
        id: crypto.randomUUID(),
        username: scimUser.userName,
        email: scimUser.emails[0].value,
        passwordHash: '', // SCIM users typically use SSO
        firstName: scimUser.name?.givenName || '',
        lastName: scimUser.name?.familyName || '',
        tenantId,
        role: 'Viewer' as const, // Default role
        isActive: scimUser.active !== false,
        createdAt: new Date()
      };

      await db.insert(users).values(newUser);

      logger.info('SCIM user created', {
        userId: newUser.id,
        email: newUser.email,
        tenantId
      });

      return {
        id: newUser.id,
        userName: newUser.username,
        name: {
          givenName: newUser.firstName,
          familyName: newUser.lastName
        },
        emails: [{
          value: newUser.email,
          primary: true
        }],
        active: newUser.isActive,
        groups: [newUser.role],
        meta: {
          resourceType: 'User',
          created: newUser.createdAt
        }
      };
    } catch (error) {
      logger.error('SCIM createUser failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId,
        userName: scimUser.userName
      });
      throw error;
    }
  }

  // Update user via SCIM
  async updateUser(tenantId: string, userId: string, scimUser: any): Promise<any> {
    try {
      const updateData = {
        username: scimUser.userName,
        email: scimUser.emails?.[0]?.value,
        firstName: scimUser.name?.givenName,
        lastName: scimUser.name?.familyName,
        isActive: scimUser.active,
        updatedAt: new Date()
      };

      await db.update(users)
        .set(updateData)
        .where(eq(users.id, userId));

      logger.info('SCIM user updated', { userId, tenantId });

      return {
        id: userId,
        userName: updateData.username,
        name: {
          givenName: updateData.firstName,
          familyName: updateData.lastName
        },
        emails: [{
          value: updateData.email,
          primary: true
        }],
        active: updateData.isActive,
        meta: {
          resourceType: 'User',
          lastModified: updateData.updatedAt
        }
      };
    } catch (error) {
      logger.error('SCIM updateUser failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId,
        tenantId
      });
      throw error;
    }
  }

  // Delete user via SCIM
  async deleteUser(tenantId: string, userId: string): Promise<void> {
    try {
      await db.update(users)
        .set({ isActive: false, updatedAt: new Date() })
        .where(eq(users.id, userId));

      logger.info('SCIM user deactivated', { userId, tenantId });
    } catch (error) {
      logger.error('SCIM deleteUser failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId,
        tenantId
      });
      throw error;
    }
  }
}

// Initialize managers
export const ssoManager = new SSOManager();
export const scimManager = new SCIMManager();