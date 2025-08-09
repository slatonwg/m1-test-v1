import crypto from 'crypto';
import { db } from './db';
import { auditLogs, type AuditLog, type AuditLogQuery, AuditAction } from '@shared/schema';
import { z } from 'zod';
import { eq, and, gte, lte, desc, sql } from 'drizzle-orm';

// Audit configuration
const AUDIT_SECRET = process.env.AUDIT_SECRET || 'default-audit-secret-change-in-production';

interface AuditLogInput {
  userId: string;
  userName: string;
  userRole: string;
  action: z.infer<typeof AuditAction>;
  resource: string;
  resourceId?: string;
  description: string;
  metadata?: any;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  beforeState?: any;
  afterState?: any;
  success?: boolean;
  errorMessage?: string;
}

class AuditService {
  private lastHash: string | null = null;

  async initialize() {
    try {
      // Get the latest audit log to establish hash chain
      const latestLog = await db
        .select({ hash: auditLogs.hash })
        .from(auditLogs)
        .orderBy(desc(auditLogs.timestamp))
        .limit(1);

      this.lastHash = latestLog[0]?.hash || null;
      console.log('✅ Audit service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize audit service:', error);
    }
  }

  private generateHash(logData: AuditLogInput, previousHash: string | null): string {
    // Create a deterministic string from the log data
    const dataString = JSON.stringify({
      timestamp: new Date().toISOString(),
      userId: logData.userId,
      action: logData.action,
      resource: logData.resource,
      resourceId: logData.resourceId,
      description: logData.description,
      success: logData.success,
      previousHash: previousHash
    });

    // Create HMAC hash with secret
    const hmac = crypto.createHmac('sha256', AUDIT_SECRET);
    hmac.update(dataString);
    return hmac.digest('hex');
  }

  async log(logInput: AuditLogInput): Promise<AuditLog> {
    try {
      const timestamp = new Date();
      const logId = crypto.randomUUID();

      // Generate hash for this log entry
      const hash = this.generateHash(logInput, this.lastHash);

      // Create audit log entry
      const auditLogData = {
        id: logId,
        timestamp,
        userId: logInput.userId,
        userName: logInput.userName,
        userRole: logInput.userRole,
        action: logInput.action,
        resource: logInput.resource,
        resourceId: logInput.resourceId || null,
        description: logInput.description,
        metadata: logInput.metadata || null,
        ipAddress: logInput.ipAddress || null,
        userAgent: logInput.userAgent || null,
        sessionId: logInput.sessionId || null,
        beforeState: logInput.beforeState || null,
        afterState: logInput.afterState || null,
        success: logInput.success ?? true,
        errorMessage: logInput.errorMessage || null,
        hash,
        previousHash: this.lastHash,
      };

      // Insert into database
      const [newLog] = await db.insert(auditLogs).values(auditLogData).returning();

      // Update last hash for chain integrity
      this.lastHash = hash;

      console.log(`📝 Audit log created: ${logInput.action} on ${logInput.resource} by ${logInput.userName}`);
      return newLog;
    } catch (error) {
      console.error('❌ Failed to create audit log:', error);
      throw error;
    }
  }

  async getLogs(query: AuditLogQuery) {
    try {
      let dbQuery = db.select().from(auditLogs);

      // Build where conditions
      const conditions = [];
      
      if (query.userId) {
        conditions.push(eq(auditLogs.userId, query.userId));
      }
      
      if (query.action) {
        conditions.push(eq(auditLogs.action, query.action));
      }
      
      if (query.resource) {
        conditions.push(eq(auditLogs.resource, query.resource));
      }
      
      if (query.startDate) {
        conditions.push(gte(auditLogs.timestamp, new Date(query.startDate)));
      }
      
      if (query.endDate) {
        conditions.push(lte(auditLogs.timestamp, new Date(query.endDate)));
      }

      if (conditions.length > 0) {
        dbQuery = dbQuery.where(and(...conditions));
      }

      // Apply ordering, limit, and offset
      const logs = await dbQuery
        .orderBy(desc(auditLogs.timestamp))
        .limit(query.limit)
        .offset(query.offset);

      // Get total count for pagination
      let countQuery = db.select({ count: sql<number>`count(*)` }).from(auditLogs);
      if (conditions.length > 0) {
        countQuery = countQuery.where(and(...conditions));
      }
      const [{ count }] = await countQuery;

      return {
        logs,
        total: count,
        hasMore: query.offset + logs.length < count
      };
    } catch (error) {
      console.error('❌ Failed to fetch audit logs:', error);
      throw error;
    }
  }

  async verifyLogIntegrity(logId: string): Promise<{ valid: boolean; reason?: string }> {
    try {
      const log = await db.select().from(auditLogs).where(eq(auditLogs.id, logId)).limit(1);
      
      if (!log.length) {
        return { valid: false, reason: 'Log not found' };
      }

      const logEntry = log[0];

      // Recreate the hash
      const expectedHash = this.generateHash({
        userId: logEntry.userId,
        userName: logEntry.userName,
        userRole: logEntry.userRole,
        action: logEntry.action as any,
        resource: logEntry.resource,
        resourceId: logEntry.resourceId || undefined,
        description: logEntry.description,
        metadata: logEntry.metadata,
        success: logEntry.success,
        errorMessage: logEntry.errorMessage || undefined,
      }, logEntry.previousHash);

      if (expectedHash !== logEntry.hash) {
        return { valid: false, reason: 'Hash mismatch - log may have been tampered with' };
      }

      return { valid: true };
    } catch (error) {
      console.error('❌ Failed to verify log integrity:', error);
      return { valid: false, reason: 'Verification failed' };
    }
  }

  async verifyChainIntegrity(): Promise<{ valid: boolean; brokenAt?: string; reason?: string }> {
    try {
      const logs = await db
        .select()
        .from(auditLogs)
        .orderBy(auditLogs.timestamp);

      let previousHash: string | null = null;

      for (const log of logs) {
        if (log.previousHash !== previousHash) {
          return {
            valid: false,
            brokenAt: log.id,
            reason: `Chain broken at log ${log.id}: expected previous hash ${previousHash}, got ${log.previousHash}`
          };
        }

        // Verify this log's hash
        const integrity = await this.verifyLogIntegrity(log.id);
        if (!integrity.valid) {
          return {
            valid: false,
            brokenAt: log.id,
            reason: `Log integrity check failed: ${integrity.reason}`
          };
        }

        previousHash = log.hash;
      }

      return { valid: true };
    } catch (error) {
      console.error('❌ Failed to verify chain integrity:', error);
      return { valid: false, reason: 'Chain verification failed' };
    }
  }

  // Convenience methods for common audit events
  async logUserAction(
    userId: string,
    userName: string,
    userRole: string,
    action: z.infer<typeof AuditAction>,
    resource: string,
    description: string,
    options: Partial<AuditLogInput> = {}
  ) {
    return this.log({
      userId,
      userName,
      userRole,
      action,
      resource,
      description,
      ...options
    });
  }

  async logApprovalAction(
    userId: string,
    userName: string,
    userRole: string,
    approvalId: string,
    action: 'approve' | 'reject',
    comments?: string
  ) {
    return this.log({
      userId,
      userName,
      userRole,
      action: action === 'approve' ? 'approval.approve' : 'approval.reject',
      resource: 'approval_flow',
      resourceId: approvalId,
      description: `${action === 'approve' ? 'Approved' : 'Rejected'} approval request`,
      metadata: { comments }
    });
  }

  async logPolicyChange(
    userId: string,
    userName: string,
    userRole: string,
    policyId: string,
    action: 'create' | 'update' | 'delete',
    beforeState?: any,
    afterState?: any
  ) {
    return this.log({
      userId,
      userName,
      userRole,
      action: `policy.${action}` as any,
      resource: 'treasury_policy',
      resourceId: policyId,
      description: `${action === 'create' ? 'Created' : action === 'update' ? 'Updated' : 'Deleted'} treasury policy`,
      beforeState,
      afterState
    });
  }

  async logTradeExecution(
    userId: string,
    userName: string,
    userRole: string,
    tradeId: string,
    tradeType: string,
    amount: string,
    currency: string
  ) {
    return this.log({
      userId,
      userName,
      userRole,
      action: 'trade.execute',
      resource: 'trade',
      resourceId: tradeId,
      description: `Executed ${tradeType} trade: ${amount} ${currency}`,
      metadata: { tradeType, amount, currency }
    });
  }
}

// Singleton instance
export const auditService = new AuditService();

// Express middleware for automatic audit logging
export function auditMiddleware(action: z.infer<typeof AuditAction>, resource: string) {
  return async (req: any, res: any, next: any) => {
    const originalSend = res.send;
    
    res.send = function(data: any) {
      // Log the request after response
      setImmediate(async () => {
        try {
          const userId = req.user?.id || 'anonymous';
          const userName = req.user?.name || 'Anonymous';
          const userRole = req.user?.role || 'Unknown';
          
          await auditService.log({
            userId,
            userName,
            userRole,
            action,
            resource,
            description: `${req.method} ${req.path}`,
            metadata: {
              method: req.method,
              path: req.path,
              query: req.query,
              body: req.body,
              statusCode: res.statusCode
            },
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            sessionId: req.sessionID,
            success: res.statusCode < 400
          });
        } catch (error) {
          console.error('Audit middleware error:', error);
        }
      });

      return originalSend.call(this, data);
    };

    next();
  };
}