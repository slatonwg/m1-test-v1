import { Router } from 'express';
import { db } from './db';
import { users, rbacPolicies, approvalFlows, approvalSteps, auditLogs } from '@shared/schema';
import { rbacService } from './rbac';
import { auditService } from './audit';
import { approvalEngine } from './approval-engine';
import { eq, desc } from 'drizzle-orm';

const router = Router();

// Initialize services
router.use(async (req, res, next) => {
  if (!rbacService.getEnforcer()) {
    await rbacService.initialize();
  }
  next();
});

// Get current user permissions
router.get('/permissions', async (req, res) => {
  try {
    const userId = req.headers['user-id'] as string || 'demo-user';
    const permissions = await rbacService.getUserPermissions(userId);
    res.json({ permissions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get permissions' });
  }
});

// Check specific permission
router.post('/check-permission', async (req, res) => {
  try {
    const { userId, resource, action } = req.body;
    const hasPermission = await rbacService.checkPermission(userId, resource, action);
    res.json({ hasPermission });
  } catch (error) {
    res.status(500).json({ error: 'Permission check failed' });
  }
});

// Get all users with roles
router.get('/users', async (req, res) => {
  try {
    const allUsers = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      role: users.role,
      firstName: users.firstName,
      lastName: users.lastName,
      department: users.department,
      isActive: users.isActive,
      lastLogin: users.lastLogin,
      createdAt: users.createdAt
    }).from(users);
    
    res.json(allUsers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Update user role
router.patch('/users/:userId/role', async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    
    const success = await rbacService.addUserToRole(userId, role);
    if (success) {
      res.json({ message: 'User role updated successfully' });
    } else {
      res.status(400).json({ error: 'Failed to update user role' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Get approval flows
router.get('/approvals', async (req, res) => {
  try {
    const { status, userId } = req.query;
    const flows = await approvalEngine.getApprovalFlows(
      userId as string, 
      status as string
    );
    res.json(flows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get approval flows' });
  }
});

// Get pending approvals for user
router.get('/approvals/pending/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const pendingApprovals = await approvalEngine.getPendingApprovalsForUser(userId);
    res.json(pendingApprovals);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get pending approvals' });
  }
});

// Create approval flow
router.post('/approvals', async (req, res) => {
  try {
    const flow = await approvalEngine.createApprovalFlow(req.body);
    res.json(flow);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create approval flow' });
  }
});

// Process approval action
router.post('/approvals/action', async (req, res) => {
  try {
    const result = await approvalEngine.processApprovalAction(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process approval action' });
  }
});

// Get approval flow by ID
router.get('/approvals/:flowId', async (req, res) => {
  try {
    const { flowId } = req.params;
    const flow = await approvalEngine.getApprovalFlowById(flowId);
    
    if (!flow) {
      return res.status(404).json({ error: 'Approval flow not found' });
    }
    
    res.json(flow);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get approval flow' });
  }
});

// Get audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const query = {
      userId: req.query.userId as string,
      action: req.query.action as any,
      resource: req.query.resource as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      limit: parseInt(req.query.limit as string) || 100,
      offset: parseInt(req.query.offset as string) || 0,
    };

    const result = await auditService.getLogs(query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get audit logs' });
  }
});

// Verify audit log integrity
router.post('/audit-logs/:logId/verify', async (req, res) => {
  try {
    const { logId } = req.params;
    const integrity = await auditService.verifyLogIntegrity(logId);
    res.json(integrity);
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify log integrity' });
  }
});

// Verify audit chain integrity
router.post('/audit-logs/verify-chain', async (req, res) => {
  try {
    const integrity = await auditService.verifyChainIntegrity();
    res.json(integrity);
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify chain integrity' });
  }
});

export default router;