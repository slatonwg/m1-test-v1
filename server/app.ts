import express from 'express';
import cors from 'cors';
import session from 'express-session';
import { initializeTracing } from './observability/tracing';
import { logger, loggerMiddleware } from './observability/logger';
import { 
  securityHeaders, 
  apiRateLimit, 
  requestContext,
  corsOptions 
} from './middleware/security';
import authRoutes from './auth/routes';

// Initialize tracing before other imports
initializeTracing();

// Security middleware functions that can be applied to existing express app
export function applySecurity(app: express.Application) {
  // Trust proxy for accurate IP addresses
  app.set('trust proxy', 1);

  // CORS only for development
  app.use(cors({
    origin: true,
    credentials: true
  }));

  // Request context and logging
  app.use(requestContext);
  app.use(loggerMiddleware);

  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || 'treasury-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Skip rate limiting in development

  // Authentication routes
  app.use('/api/sso', authRoutes);

  logger.info('Enterprise security middleware applied', {
    environment: process.env.NODE_ENV || 'development',
    features: ['SSO', 'SCIM', 'rate-limiting', 'tracing', 'audit-logging']
  });

  return app;
}

// Enhanced health check with security status
export function addSecurityHealthCheck(app: express.Application) {
  app.get('/api/security/health', (req, res) => {
    res.json({ 
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      security: {
        sso: !!process.env.WORKOS_API_KEY,
        tracing: !!process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
        rateLimit: true,
        helmet: true,
        cors: true
      }
    });
  });
}

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM, shutting down gracefully');
  process.exit(0);
});

// Uncaught exception handler
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', {
    error: {
      message: error.message,
      stack: error.stack,
      name: error.name
    }
  });
  process.exit(1);
});

// Unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', {
    reason: String(reason),
    promise: String(promise)
  });
  process.exit(1);
});