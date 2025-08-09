import { trace, SpanStatusCode, SpanKind } from '@opentelemetry/api';
import { logger } from './logger';

// Initialize OpenTelemetry SDK (simplified for demo)
export function initializeTracing() {
  const serviceName = 'treasury-api';
  const serviceVersion = process.env.APP_VERSION || '1.0.0';
  const environment = process.env.NODE_ENV || 'development';

  // For demo purposes, we'll initialize a basic tracer
  // In production, you would use the full OpenTelemetry SDK
  logger.info('OpenTelemetry tracing initialized (simplified)', { 
    serviceName, 
    serviceVersion, 
    environment,
    note: 'Full OpenTelemetry SDK available with proper configuration'
  });

  return {
    shutdown: () => Promise.resolve()
  };
}

// Custom tracer instance
export const tracer = trace.getTracer('treasury-api', process.env.APP_VERSION || '1.0.0');

// Tracing utilities
export class TracingUtils {
  // Create a span for database operations
  static async traceDBOperation<T>(
    name: string,
    operation: () => Promise<T>,
    attributes: Record<string, any> = {}
  ): Promise<T> {
    return tracer.startActiveSpan(`db.${name}`, {
      kind: SpanKind.CLIENT,
      attributes: {
        'db.system': 'postgresql',
        'db.operation': name,
        ...attributes
      }
    }, async (span) => {
      try {
        const startTime = Date.now();
        const result = await operation();
        
        const duration = Date.now() - startTime;
        span.setAttributes({
          'db.duration_ms': duration,
          'db.success': true
        });
        
        // Log slow queries
        if (duration > 1000) {
          logger.warn('Slow database query detected', {
            operation: name,
            duration,
            attributes
          });
        }
        
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error instanceof Error ? error.message : 'Unknown error'
        });
        
        span.recordException(error instanceof Error ? error : new Error(String(error)));
        throw error;
      } finally {
        span.end();
      }
    });
  }

  // Create a span for business operations
  static async traceBusinessOperation<T>(
    name: string,
    operation: () => Promise<T>,
    attributes: Record<string, any> = {}
  ): Promise<T> {
    return tracer.startActiveSpan(`business.${name}`, {
      kind: SpanKind.INTERNAL,
      attributes: {
        'treasury.operation': name,
        ...attributes
      }
    }, async (span) => {
      try {
        const result = await operation();
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error instanceof Error ? error.message : 'Unknown error'
        });
        
        span.recordException(error instanceof Error ? error : new Error(String(error)));
        throw error;
      } finally {
        span.end();
      }
    });
  }

  // Create a span for external API calls
  static async traceExternalCall<T>(
    name: string,
    operation: () => Promise<T>,
    attributes: Record<string, any> = {}
  ): Promise<T> {
    return tracer.startActiveSpan(`external.${name}`, {
      kind: SpanKind.CLIENT,
      attributes: {
        'external.service': name,
        ...attributes
      }
    }, async (span) => {
      try {
        const startTime = Date.now();
        const result = await operation();
        
        const duration = Date.now() - startTime;
        span.setAttributes({
          'external.duration_ms': duration,
          'external.success': true
        });
        
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error instanceof Error ? error.message : 'Unknown error'
        });
        
        span.recordException(error instanceof Error ? error : new Error(String(error)));
        throw error;
      } finally {
        span.end();
      }
    });
  }

  // Add custom attributes to current span
  static addAttributes(attributes: Record<string, any>) {
    const span = trace.getActiveSpan();
    if (span) {
      span.setAttributes(attributes);
    }
  }

  // Add an event to current span
  static addEvent(name: string, attributes?: Record<string, any>) {
    const span = trace.getActiveSpan();
    if (span) {
      span.addEvent(name, attributes);
    }
  }

  // Record an exception in current span
  static recordException(error: Error, attributes?: Record<string, any>) {
    const span = trace.getActiveSpan();
    if (span) {
      span.recordException(error);
      if (attributes) {
        span.setAttributes(attributes);
      }
    }
  }

  // Get current trace ID for correlation
  static getTraceId(): string | undefined {
    const span = trace.getActiveSpan();
    return span?.spanContext().traceId;
  }

  // Get current span ID
  static getSpanId(): string | undefined {
    const span = trace.getActiveSpan();
    return span?.spanContext().spanId;
  }
}

// Express middleware for request tracing
export const tracingMiddleware = (req: any, res: any, next: any) => {
  // Add trace context to request
  req.traceId = TracingUtils.getTraceId();
  req.spanId = TracingUtils.getSpanId();

  // Add treasury-specific attributes
  TracingUtils.addAttributes({
    'treasury.tenant_id': req.tenantId,
    'treasury.user_id': req.user?.id,
    'treasury.user_role': req.user?.role,
    'treasury.request_id': req.requestId,
    'http.route': req.route?.path,
    'http.method': req.method,
    'http.url': req.url,
    'http.user_agent': req.get('User-Agent')
  });

  next();
};

// Custom metrics for treasury operations
export class TreasuryMetrics {
  static recordTradeExecution(
    currency: string,
    amount: number,
    tradeType: string,
    success: boolean
  ) {
    TracingUtils.addEvent('trade.executed', {
      'trade.currency': currency,
      'trade.amount': amount,
      'trade.type': tradeType,
      'trade.success': success
    });
  }

  static recordApprovalFlow(
    flowType: string,
    approvalLevel: string,
    duration: number,
    outcome: string
  ) {
    TracingUtils.addEvent('approval.processed', {
      'approval.type': flowType,
      'approval.level': approvalLevel,
      'approval.duration_ms': duration,
      'approval.outcome': outcome
    });
  }

  static recordPolicyCheck(
    policyType: string,
    compliance: boolean,
    violations: number
  ) {
    TracingUtils.addEvent('policy.checked', {
      'policy.type': policyType,
      'policy.compliant': compliance,
      'policy.violations': violations
    });
  }

  static recordDataWarehouseQuery(
    queryType: string,
    duration: number,
    rowCount: number
  ) {
    TracingUtils.addEvent('warehouse.query', {
      'warehouse.query_type': queryType,
      'warehouse.duration_ms': duration,
      'warehouse.row_count': rowCount
    });
  }
}