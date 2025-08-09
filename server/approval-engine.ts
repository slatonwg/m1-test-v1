import { db } from './db';
import { 
  approvalFlows, 
  approvalSteps, 
  users,
  type ApprovalFlow, 
  type ApprovalStep,
  type ApprovalAction,
  ApprovalStatus,
  ApprovalType
} from '@shared/schema';
import { z } from 'zod';
import { eq, and, desc } from 'drizzle-orm';
import { auditService } from './audit';
import { rbacService } from './rbac';

interface CreateApprovalFlowInput {
  type: 'hedge' | 'trade' | 'repurchase' | 'policy' | 'investment';
  title: string;
  description?: string;
  requestorId: string;
  requestorName: string;
  amount?: string;
  currency?: string;
  requestData: any;
  businessJustification?: string;
  riskAssessment?: string;
  deadline?: Date;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}

interface ApprovalRule {
  type: 'hedge' | 'trade' | 'repurchase' | 'policy' | 'investment';
  conditions: {
    amountThreshold?: number;
    currency?: string[];
    priority?: string[];
  };
  approvers: Array<{
    role: string;
    required: boolean;
    order: number;
  }>;
}

// Approval rules configuration
const APPROVAL_RULES: ApprovalRule[] = [
  {
    type: 'hedge',
    conditions: { amountThreshold: 50000000 }, // $50M
    approvers: [
      { role: 'Treasurer', required: true, order: 1 },
      { role: 'Admin', required: true, order: 2 }
    ]
  },
  {
    type: 'hedge',
    conditions: { amountThreshold: 10000000 }, // $10M
    approvers: [
      { role: 'Treasurer', required: true, order: 1 }
    ]
  },
  {
    type: 'trade',
    conditions: { amountThreshold: 100000000 }, // $100M
    approvers: [
      { role: 'Treasurer', required: true, order: 1 },
      { role: 'Admin', required: true, order: 2 }
    ]
  },
  {
    type: 'trade',
    conditions: { amountThreshold: 25000000 }, // $25M
    approvers: [
      { role: 'Treasurer', required: true, order: 1 }
    ]
  },
  {
    type: 'repurchase',
    conditions: { amountThreshold: 75000000 }, // $75M
    approvers: [
      { role: 'Treasurer', required: true, order: 1 },
      { role: 'Admin', required: true, order: 2 }
    ]
  },
  {
    type: 'policy',
    conditions: {},
    approvers: [
      { role: 'Treasurer', required: true, order: 1 },
      { role: 'Admin', required: true, order: 2 }
    ]
  },
  {
    type: 'investment',
    conditions: { amountThreshold: 50000000 }, // $50M
    approvers: [
      { role: 'Treasurer', required: true, order: 1 },
      { role: 'Admin', required: true, order: 2 }
    ]
  }
];

class ApprovalEngine {
  async createApprovalFlow(input: CreateApprovalFlowInput): Promise<ApprovalFlow> {
    try {
      const flowId = crypto.randomUUID();
      
      // Determine approval requirements based on rules
      const applicableRule = this.findApplicableRule(input);
      const requiredApprovers = applicableRule?.approvers.filter(a => a.required).length || 1;

      // Create approval flow
      const flowData = {
        id: flowId,
        type: input.type,
        title: input.title,
        description: input.description || null,
        requestorId: input.requestorId,
        requestorName: input.requestorName,
        amount: input.amount || null,
        currency: input.currency || null,
        requestData: input.requestData,
        businessJustification: input.businessJustification || null,
        riskAssessment: input.riskAssessment || null,
        requiredApprovers,
        deadline: input.deadline || null,
        priority: input.priority || 'medium',
      };

      const [flow] = await db.insert(approvalFlows).values(flowData).returning();

      // Create approval steps if we have a rule
      if (applicableRule) {
        await this.createApprovalSteps(flowId, applicableRule.approvers);
      }

      // Log audit event
      await auditService.log({
        userId: input.requestorId,
        userName: input.requestorName,
        userRole: 'Unknown', // Will be updated by caller
        action: 'approval.create',
        resource: 'approval_flow',
        resourceId: flowId,
        description: `Created approval request: ${input.title}`,
        metadata: { type: input.type, amount: input.amount, currency: input.currency }
      });

      return flow;
    } catch (error) {
      console.error('Failed to create approval flow:', error);
      throw error;
    }
  }

  private findApplicableRule(input: CreateApprovalFlowInput): ApprovalRule | null {
    const rulesForType = APPROVAL_RULES.filter(rule => rule.type === input.type);
    
    for (const rule of rulesForType) {
      const conditions = rule.conditions;
      
      // Check amount threshold
      if (conditions.amountThreshold && input.amount) {
        const amount = parseFloat(input.amount);
        if (amount >= conditions.amountThreshold) {
          return rule;
        }
      }
      
      // Check currency
      if (conditions.currency && input.currency) {
        if (conditions.currency.includes(input.currency)) {
          return rule;
        }
      }
      
      // Check priority
      if (conditions.priority && input.priority) {
        if (conditions.priority.includes(input.priority)) {
          return rule;
        }
      }
    }

    // Return the most basic rule for the type
    return rulesForType.find(rule => Object.keys(rule.conditions).length === 0) || null;
  }

  private async createApprovalSteps(flowId: string, approvers: ApprovalRule['approvers']) {
    for (const approver of approvers) {
      const stepId = crypto.randomUUID();
      
      await db.insert(approvalSteps).values({
        id: stepId,
        flowId,
        stepOrder: approver.order,
        approverRole: approver.role,
        isRequired: approver.required,
      });
    }
  }

  async processApprovalAction(action: ApprovalAction): Promise<{ success: boolean; message: string }> {
    try {
      // Get the approval flow
      const flow = await db.select().from(approvalFlows)
        .where(eq(approvalFlows.id, action.flowId))
        .limit(1);

      if (!flow.length) {
        return { success: false, message: 'Approval flow not found' };
      }

      const approvalFlow = flow[0];

      if (approvalFlow.status !== 'pending') {
        return { success: false, message: 'Approval flow is not pending' };
      }

      // Check if user has permission to approve
      const hasPermission = await rbacService.checkPermission(
        action.userId, 
        approvalFlow.type, 
        'approve'
      );

      if (!hasPermission) {
        return { success: false, message: 'Insufficient permissions to approve' };
      }

      // Get approval steps for this flow
      const steps = await db.select().from(approvalSteps)
        .where(eq(approvalSteps.flowId, action.flowId));

      // Find the step for this user's role
      const user = await db.select().from(users)
        .where(eq(users.id, action.userId))
        .limit(1);

      if (!user.length) {
        return { success: false, message: 'User not found' };
      }

      const userRole = user[0].role;
      const userStep = steps.find(step => step.approverRole === userRole);

      if (!userStep) {
        return { success: false, message: 'No approval step found for your role' };
      }

      // Update the approval step
      await db.update(approvalSteps)
        .set({
          status: action.action === 'approve' ? 'approved' : 'rejected',
          approverUserId: action.userId,
          approverName: action.userName,
          approvedAt: new Date(),
          comments: action.comments || null,
        })
        .where(eq(approvalSteps.id, userStep.id));

      // Update the approval flow
      const updatedFields: any = { updatedAt: new Date() };

      if (action.action === 'approve') {
        // Add to approved list
        const currentApprovers = approvalFlow.currentApprovers || [];
        const approvedBy = approvalFlow.approvedBy || [];
        
        updatedFields.currentApprovers = [...currentApprovers, action.userId];
        updatedFields.approvedBy = [...approvedBy, action.userId];

        // Check if all required approvals are complete
        const requiredSteps = steps.filter(step => step.isRequired);
        const approvedRequiredSteps = await db.select().from(approvalSteps)
          .where(and(
            eq(approvalSteps.flowId, action.flowId),
            eq(approvalSteps.status, 'approved'),
            eq(approvalSteps.isRequired, true)
          ));

        if (approvedRequiredSteps.length >= requiredSteps.length) {
          updatedFields.status = 'approved';
          updatedFields.completedAt = new Date();
        }
      } else {
        // Rejected - flow is rejected
        const rejectedBy = approvalFlow.rejectedBy || [];
        updatedFields.rejectedBy = [...rejectedBy, action.userId];
        updatedFields.status = 'rejected';
        updatedFields.completedAt = new Date();
      }

      // Add comments
      if (action.comments) {
        const currentComments = approvalFlow.comments || [];
        updatedFields.comments = [...currentComments, `${action.userName}: ${action.comments}`];
      }

      await db.update(approvalFlows)
        .set(updatedFields)
        .where(eq(approvalFlows.id, action.flowId));

      // Log audit event
      await auditService.logApprovalAction(
        action.userId,
        action.userName,
        userRole,
        action.flowId,
        action.action,
        action.comments
      );

      return { 
        success: true, 
        message: `Successfully ${action.action === 'approve' ? 'approved' : 'rejected'} the request` 
      };

    } catch (error) {
      console.error('Failed to process approval action:', error);
      return { success: false, message: 'Failed to process approval action' };
    }
  }

  async getApprovalFlows(userId?: string, status?: string) {
    try {
      let query = db.select().from(approvalFlows);

      if (status) {
        query = query.where(eq(approvalFlows.status, status as any));
      }

      const flows = await query.orderBy(desc(approvalFlows.createdAt));

      // Get approval steps for each flow
      const flowsWithSteps = await Promise.all(
        flows.map(async (flow) => {
          const steps = await db.select().from(approvalSteps)
            .where(eq(approvalSteps.flowId, flow.id));
          
          return {
            ...flow,
            steps
          };
        })
      );

      return flowsWithSteps;
    } catch (error) {
      console.error('Failed to get approval flows:', error);
      throw error;
    }
  }

  async getPendingApprovalsForUser(userId: string) {
    try {
      // Get user role
      const user = await db.select().from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user.length) return [];

      const userRole = user[0].role;

      // Get pending approval flows that need this user's role
      const pendingFlows = await db.select().from(approvalFlows)
        .where(eq(approvalFlows.status, 'pending'));

      const userPendingApprovals = [];

      for (const flow of pendingFlows) {
        const steps = await db.select().from(approvalSteps)
          .where(and(
            eq(approvalSteps.flowId, flow.id),
            eq(approvalSteps.approverRole, userRole),
            eq(approvalSteps.status, 'pending')
          ));

        if (steps.length > 0) {
          userPendingApprovals.push({
            ...flow,
            steps
          });
        }
      }

      return userPendingApprovals;
    } catch (error) {
      console.error('Failed to get pending approvals for user:', error);
      throw error;
    }
  }

  async getApprovalFlowById(flowId: string) {
    try {
      const flow = await db.select().from(approvalFlows)
        .where(eq(approvalFlows.id, flowId))
        .limit(1);

      if (!flow.length) return null;

      const steps = await db.select().from(approvalSteps)
        .where(eq(approvalSteps.flowId, flowId));

      return {
        ...flow[0],
        steps
      };
    } catch (error) {
      console.error('Failed to get approval flow by ID:', error);
      throw error;
    }
  }
}

// Singleton instance
export const approvalEngine = new ApprovalEngine();