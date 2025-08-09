import winston from 'winston';
import { createNamespace } from 'cls-hooked';

// Create namespace for request context
export const requestContext = createNamespace('treasury-request');

// Custom format for structured logging
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf((info) => {
    // Add request context if available
    const context = requestContext?.get('context') || {};
    
    return JSON.stringify({
      timestamp: info.timestamp,
      level: info.level,
      message: info.message,
      service: 'treasury-api',
      environment: process.env.NODE_ENV || 'development',
      version: process.env.APP_VERSION || '1.0.0',
      ...context,
      ...info
    });
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: {
    service: 'treasury-api'
  },
  transports: [
    // Console transport for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Security-specific logger
export const securityLogger = winston.createLogger({
  level: 'info',
  format: logFormat,
  transports: [
    new winston.transports.Console()
  ]
});

// Audit logger for compliance
export const auditLogger = winston.createLogger({
  level: 'info',
  format: logFormat,
  transports: [
    new winston.transports.Console()
  ]
});

// Performance logger
export const performanceLogger = winston.createLogger({
  level: 'info',
  format: logFormat,
  transports: [
    new winston.transports.Console()
  ]
});

// Middleware to add request context to logs
export const loggerMiddleware = (req: any, res: any, next: any) => {
  requestContext.run(() => {
    const context = {
      requestId: req.requestId,
      userId: req.user?.id,
      tenantId: req.tenantId,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      method: req.method,
      path: req.path
    };
    
    requestContext.set('context', context);
    next();
  });
};

// Log levels for different types of events
export const LogLevels = {
  ERROR: 'error',
  WARN: 'warn', 
  INFO: 'info',
  DEBUG: 'debug'
} as const;

// Structured logging helpers
export const loggers = {
  // Security events
  security: {
    authSuccess: (data: any) => securityLogger.info('Authentication successful', data),
    authFailure: (data: any) => securityLogger.warn('Authentication failed', data),
    authorizationDenied: (data: any) => securityLogger.warn('Authorization denied', data),
    suspiciousActivity: (data: any) => securityLogger.error('Suspicious activity detected', data),
    rateLimitExceeded: (data: any) => securityLogger.warn('Rate limit exceeded', data)
  },
  
  // Business events
  business: {
    tradeExecuted: (data: any) => auditLogger.info('Trade executed', { ...data, event: 'TRADE_EXECUTED' }),
    approvalCreated: (data: any) => auditLogger.info('Approval created', { ...data, event: 'APPROVAL_CREATED' }),
    approvalProcessed: (data: any) => auditLogger.info('Approval processed', { ...data, event: 'APPROVAL_PROCESSED' }),
    policyUpdated: (data: any) => auditLogger.info('Policy updated', { ...data, event: 'POLICY_UPDATED' })
  },
  
  // Performance events
  performance: {
    slowQuery: (data: any) => performanceLogger.warn('Slow database query', data),
    highLatency: (data: any) => performanceLogger.warn('High response latency', data),
    resourceUsage: (data: any) => performanceLogger.info('Resource usage metrics', data)
  }
};

// Error tracking helper
export const trackError = (error: Error, context: any = {}) => {
  logger.error('Application error', {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    },
    ...context
  });
};

// Simplified logger for demo - remove file logging that requires directory creation
// In production, you would properly configure log directories and rotation