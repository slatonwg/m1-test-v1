import { z } from 'zod';
import { createInsertSchema } from 'drizzle-zod';
import { pgTable, text, timestamp, boolean, integer, jsonb } from 'drizzle-orm/pg-core';

// User Roles and Permissions
export const UserRole = z.enum(['Admin', 'Treasurer', 'Analyst', 'Viewer']);
export const Permission = z.enum([
  'view-cash',
  'view-fx', 
  'view-debt',
  'view-repurchase',
  'view-policies',
  'view-reports',
  'approve-hedge',
  'approve-trade',
  'approve-repurchase',
  'approve-policy',
  'execute-hedge',
  'execute-trade', 
  'execute-repurchase',
  'edit-policy',
  'create-policy',
  'delete-policy',
  'admin-users',
  'admin-system'
]);

export type UserRoleType = z.infer<typeof UserRole>;
export type PermissionType = z.infer<typeof Permission>;

// Users table
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  username: text('username').unique().notNull(),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').$type<UserRoleType>().notNull().default('Viewer'),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  department: text('department'),
  isActive: boolean('is_active').default(true),
  lastLogin: timestamp('last_login'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// RBAC Policy Rules (for Casbin)
export const rbacPolicies = pgTable('rbac_policies', {
  id: text('id').primaryKey(),
  policyType: text('policy_type').notNull(), // 'p' for permission, 'g' for grouping
  subject: text('subject').notNull(), // role or user
  object: text('object').notNull(), // resource
  action: text('action').notNull(), // permission
  effect: text('effect').default('allow'), // allow/deny
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Approval Flows
export const ApprovalStatus = z.enum(['pending', 'approved', 'rejected', 'cancelled']);
export const ApprovalType = z.enum(['hedge', 'trade', 'repurchase', 'policy', 'investment']);

export const approvalFlows = pgTable('approval_flows', {
  id: text('id').primaryKey(),
  type: text('type').$type<z.infer<typeof ApprovalType>>().notNull(),
  title: text('title').notNull(),
  description: text('description'),
  requestorId: text('requestor_id').notNull(),
  requestorName: text('requestor_name').notNull(),
  status: text('status').$type<z.infer<typeof ApprovalStatus>>().notNull().default('pending'),
  priority: text('priority').notNull().default('medium'), // low, medium, high, critical
  amount: text('amount'), // BigInt as string for large financial amounts
  currency: text('currency'),
  requestData: jsonb('request_data').notNull(), // The actual request payload
  businessJustification: text('business_justification'),
  riskAssessment: text('risk_assessment'),
  requiredApprovers: integer('required_approvers').notNull().default(1),
  currentApprovers: text('current_approvers').array().default([]),
  approvedBy: text('approved_by').array().default([]),
  rejectedBy: text('rejected_by').array().default([]),
  comments: text('comments').array().default([]),
  deadline: timestamp('deadline'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

// Approval Steps/Chain
export const approvalSteps = pgTable('approval_steps', {
  id: text('id').primaryKey(),
  flowId: text('flow_id').notNull(),
  stepOrder: integer('step_order').notNull(),
  approverRole: text('approver_role').notNull(),
  approverUserId: text('approver_user_id'),
  approverName: text('approver_name'),
  status: text('status').$type<z.infer<typeof ApprovalStatus>>().notNull().default('pending'),
  approvedAt: timestamp('approved_at'),
  comments: text('comments'),
  isRequired: boolean('is_required').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Audit Logs (append-only with signed hashes)
export const AuditAction = z.enum([
  'user.login',
  'user.logout', 
  'user.create',
  'user.update',
  'user.delete',
  'policy.create',
  'policy.update',
  'policy.delete',
  'policy.approve',
  'trade.execute',
  'trade.approve',
  'hedge.execute',
  'hedge.approve',
  'repurchase.execute',
  'repurchase.approve',
  'approval.create',
  'approval.approve',
  'approval.reject',
  'data.export',
  'system.config'
]);

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userRole: text('user_role').notNull(),
  action: text('action').$type<z.infer<typeof AuditAction>>().notNull(),
  resource: text('resource').notNull(), // what was acted upon
  resourceId: text('resource_id'), // ID of the resource
  description: text('description').notNull(),
  metadata: jsonb('metadata'), // Additional context
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  sessionId: text('session_id'),
  beforeState: jsonb('before_state'), // State before action
  afterState: jsonb('after_state'), // State after action
  success: boolean('success').notNull().default(true),
  errorMessage: text('error_message'),
  hash: text('hash').notNull(), // Signed hash for integrity
  previousHash: text('previous_hash'), // Hash of previous log entry for chain integrity
});

// Schemas for API validation
export const CreateUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLogin: true,
});

export const UpdateUserSchema = CreateUserSchema.partial().omit({
  passwordHash: true,
});

export const CreateApprovalFlowSchema = createInsertSchema(approvalFlows).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
  currentApprovers: true,
  approvedBy: true,
  rejectedBy: true,
  comments: true,
});

export const ApprovalActionSchema = z.object({
  flowId: z.string(),
  action: z.enum(['approve', 'reject']),
  comments: z.string().optional(),
  userId: z.string(),
  userName: z.string(),
});

export const AuditLogQuerySchema = z.object({
  userId: z.string().optional(),
  action: AuditAction.optional(),
  resource: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  limit: z.number().min(1).max(1000).default(100),
  offset: z.number().min(0).default(0),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type ApprovalFlow = typeof approvalFlows.$inferSelect;
export type InsertApprovalFlow = z.infer<typeof CreateApprovalFlowSchema>;
export type ApprovalStep = typeof approvalSteps.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type ApprovalAction = z.infer<typeof ApprovalActionSchema>;
export type AuditLogQuery = z.infer<typeof AuditLogQuerySchema>;