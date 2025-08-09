import { Enforcer, newEnforcer, StringAdapter, newModel } from 'casbin';
import { db } from './db';
import { rbacPolicies, users, type UserRoleType, type PermissionType } from '@shared/schema';
import { eq } from 'drizzle-orm';

// RBAC Configuration
const RBAC_MODEL = `
[request_definition]
r = sub, obj, act

[policy_definition]
p = sub, obj, act

[role_definition]
g = _, _

[policy_effect]
e = some(where (p.eft == allow))

[matchers]
m = g(r.sub, p.sub) && r.obj == p.obj && r.act == p.act
`;

// Role-Permission mappings
const ROLE_PERMISSIONS: Record<UserRoleType, PermissionType[]> = {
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

class RBACService {
  private enforcer: Enforcer | null = null;

  async initialize() {
    try {
      // Create model from string configuration
      const model = newModel();
      model.loadModelFromText(RBAC_MODEL);
      
      // Create enforcer with model and adapter
      const adapter = new StringAdapter('');
      this.enforcer = await newEnforcer(model, adapter);
      
      // Load policies from database
      await this.loadPoliciesFromDB();
      
      console.log('✅ RBAC service initialized');
      return this.enforcer;
    } catch (error) {
      console.error('❌ Failed to initialize RBAC:', error);
      // Initialize without database policies for now
      try {
        const model = newModel();
        model.loadModelFromText(RBAC_MODEL);
        const adapter = new StringAdapter('');
        this.enforcer = await newEnforcer(model, adapter);
        await this.initializeDefaultPolicies();
        console.log('✅ RBAC service initialized with default policies');
        return this.enforcer;
      } catch (fallbackError) {
        console.error('❌ RBAC fallback initialization failed:', fallbackError);
        throw fallbackError;
      }
    }
  }

  async loadPoliciesFromDB() {
    if (!this.enforcer) return;

    try {
      // Clear existing policies
      await this.enforcer.clearPolicy();

      // Load policies from database
      const policies = await db.select().from(rbacPolicies);
      
      for (const policy of policies) {
        if (policy.policyType === 'p') {
          await this.enforcer.addPolicy(policy.subject, policy.object, policy.action);
        } else if (policy.policyType === 'g') {
          await this.enforcer.addGroupingPolicy(policy.subject, policy.object);
        }
      }

      console.log(`Loaded ${policies.length} RBAC policies from database`);
    } catch (error) {
      console.error('Failed to load policies from DB:', error);
      // Fallback to default role-based permissions
      await this.initializeDefaultPolicies();
    }
  }

  async initializeDefaultPolicies() {
    if (!this.enforcer) return;

    console.log('Initializing default RBAC policies...');

    // Add role-permission mappings
    for (const [role, permissions] of Object.entries(ROLE_PERMISSIONS)) {
      for (const permission of permissions) {
        // Extract resource and action from permission (e.g., 'view-cash' -> resource='cash', action='view')
        const [action, resource] = permission.split('-');
        await this.enforcer.addPolicy(role, resource, action);
      }
    }

    // Save to database
    await this.savePolicies();
  }

  async savePolicies() {
    if (!this.enforcer) return;

    try {
      // Clear existing policies in DB
      await db.delete(rbacPolicies);

      // Get all policies from enforcer
      const policies = await this.enforcer.getPolicy();
      const groupingPolicies = await this.enforcer.getGroupingPolicy();

      // Save permission policies
      for (const policy of policies) {
        await db.insert(rbacPolicies).values({
          id: crypto.randomUUID(),
          policyType: 'p',
          subject: policy[0],
          object: policy[1],
          action: policy[2],
        });
      }

      // Save grouping policies (user-role mappings)
      for (const policy of groupingPolicies) {
        await db.insert(rbacPolicies).values({
          id: crypto.randomUUID(),
          policyType: 'g',
          subject: policy[0],
          object: policy[1],
          action: '',
        });
      }

      console.log('RBAC policies saved to database');
    } catch (error) {
      console.error('Failed to save policies:', error);
    }
  }

  async checkPermission(userId: string, resource: string, action: string): Promise<boolean> {
    if (!this.enforcer) {
      console.warn('RBAC enforcer not initialized');
      return false;
    }

    try {
      // Get user role
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user.length) return false;

      const userRole = user[0].role;
      
      // Check permission using role
      const allowed = await this.enforcer.enforce(userRole, resource, action);
      return allowed;
    } catch (error) {
      console.error('Permission check failed:', error);
      return false;
    }
  }

  async getUserPermissions(userId: string): Promise<string[]> {
    if (!this.enforcer) return [];

    try {
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user.length) return [];

      const userRole = user[0].role as UserRoleType;
      const permissions = ROLE_PERMISSIONS[userRole] || [];
      return permissions;
    } catch (error) {
      console.error('Failed to get user permissions:', error);
      return [];
    }
  }

  async addUserToRole(userId: string, role: UserRoleType) {
    if (!this.enforcer) return false;

    try {
      // Update user role in database
      await db.update(users)
        .set({ role, updatedAt: new Date() })
        .where(eq(users.id, userId));

      // Add user-role mapping in Casbin
      await this.enforcer.addGroupingPolicy(userId, role);
      await this.savePolicies();
      
      return true;
    } catch (error) {
      console.error('Failed to add user to role:', error);
      return false;
    }
  }

  async removeUserFromRole(userId: string, role: UserRoleType) {
    if (!this.enforcer) return false;

    try {
      await this.enforcer.removeGroupingPolicy(userId, role);
      await this.savePolicies();
      return true;
    } catch (error) {
      console.error('Failed to remove user from role:', error);
      return false;
    }
  }

  getEnforcer(): Enforcer | null {
    return this.enforcer;
  }
}

// Singleton instance
export const rbacService = new RBACService();

// Middleware for permission checking
export function requirePermission(resource: string, action: string) {
  return async (req: any, res: any, next: any) => {
    try {
      const userId = req.user?.id || req.headers['user-id'];
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const hasPermission = await rbacService.checkPermission(userId, resource, action);
      
      if (!hasPermission) {
        return res.status(403).json({ 
          error: 'Insufficient permissions',
          required: `${action} on ${resource}`
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: 'Permission check failed' });
    }
  };
}

// Permission checking helper
export async function checkUserPermission(
  userId: string, 
  resource: string, 
  action: string
): Promise<boolean> {
  return rbacService.checkPermission(userId, resource, action);
}