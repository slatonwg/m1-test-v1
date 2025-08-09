import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../observability/logger';

// Security headers middleware
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'", "'unsafe-eval'"], // Required for Vite dev
      connectSrc: ["'self'", "https://api.workos.com"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
});

// Rate limiting configurations
export const createRateLimiter = (options: {
  windowMs?: number;
  max?: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
}) => {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000, // 15 minutes
    max: options.max || 100,
    message: {
      error: options.message || 'Too many requests from this IP, please try again later.',
      retryAfter: Math.ceil(options.windowMs! / 1000) || 900
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
    handler: (req: Request, res: Response) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method
      });
      
      res.status(429).json({
        error: 'Rate limit exceeded',
        retryAfter: Math.ceil((options.windowMs || 900000) / 1000)
      });
    }
  });
};

// Different rate limits for different endpoints
export const authRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true
});

export const apiRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes  
  max: 1000, // 1000 requests per window
  message: 'API rate limit exceeded'
});

export const strictRateLimit = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: 'Rate limit exceeded for sensitive operations'
});

// JWT token validation middleware
export const validateJWT = (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') || 
                  req.headers['x-access-token'] as string ||
                  req.query.token as string;

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const secret = process.env.JWT_SECRET || 'your-secret-key';
    const decoded = jwt.verify(token, secret) as any;
    
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      tenantId: decoded.tenantId,
      permissions: decoded.permissions
    };

    logger.info('JWT validated', {
      userId: req.user.id,
      tenantId: req.user.tenantId,
      path: req.path
    });

    next();
  } catch (error) {
    logger.warn('JWT validation failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip,
      path: req.path
    });
    
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Tenant isolation middleware
export const tenantIsolation = (req: Request, res: Response, next: NextFunction) => {
  const tenantId = req.user?.tenantId || 
                   req.headers['x-tenant-id'] as string ||
                   req.query.tenantId as string;

  if (!tenantId) {
    logger.warn('Missing tenant ID', {
      userId: req.user?.id,
      ip: req.ip,
      path: req.path
    });
    return res.status(400).json({ error: 'Tenant ID required' });
  }

  // Validate tenant access
  if (req.user?.tenantId && req.user.tenantId !== tenantId) {
    logger.warn('Tenant access violation', {
      userId: req.user.id,
      requestedTenant: tenantId,
      userTenant: req.user.tenantId,
      ip: req.ip,
      path: req.path
    });
    return res.status(403).json({ error: 'Access denied to tenant resources' });
  }

  req.tenantId = tenantId;
  next();
};

// CORS configuration for enterprise
export const corsOptions = {
  origin: (origin: string | undefined, callback: Function) => {
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn('CORS origin rejected', { origin });
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

// Request context middleware for tracing
export const requestContext = (req: Request, res: Response, next: NextFunction) => {
  req.requestId = req.headers['x-request-id'] as string || 
                  `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  req.startTime = Date.now();
  
  res.setHeader('X-Request-ID', req.requestId);
  
  logger.info('Request started', {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    tenantId: req.tenantId
  });

  // Log response when request completes
  const originalSend = res.send;
  res.send = function(data) {
    const duration = Date.now() - req.startTime!;
    
    logger.info('Request completed', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration,
      tenantId: req.tenantId
    });
    
    return originalSend.call(this, data);
  };

  next();
};

// Declare additional properties on Request interface
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        tenantId: string;
        permissions: string[];
      };
      tenantId?: string;
      requestId?: string;
      startTime?: number;
    }
  }
}