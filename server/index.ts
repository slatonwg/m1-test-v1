import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { seedTreasuryData, runDataQualityChecks } from "./seed-data";
import { warehouse } from "./database";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Add treasury data management routes
  app.post('/api/initialize-data', async (req, res) => {
    try {
      log('🚀 Initializing treasury data warehouse...');
      await seedTreasuryData();
      const qualityReport = await runDataQualityChecks();
      
      res.json({
        success: true,
        message: 'Treasury data warehouse initialized successfully',
        dataQuality: qualityReport,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      log(`❌ Failed to initialize data: ${(error as Error).message}`);
      res.status(500).json({
        success: false,
        error: (error as Error).message,
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get('/api/data-quality', async (req, res) => {
    try {
      const qualityReport = await runDataQualityChecks();
      res.json(qualityReport);
    } catch (error) {
      log(`❌ Failed to run quality checks: ${(error as Error).message}`);
      res.status(500).json({
        success: false,
        error: (error as Error).message
      });
    }
  });

  app.get('/api/warehouse/cash-summary', async (req, res) => {
    try {
      const data = await warehouse.query('SELECT * FROM marts.cash_summary ORDER BY week_start DESC LIMIT 10;');
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get('/api/warehouse/fx-risk', async (req, res) => {
    try {
      const data = await warehouse.query('SELECT * FROM marts.fx_risk_summary;');
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get('/api/warehouse/maturity-wall', async (req, res) => {
    try {
      const data = await warehouse.query('SELECT * FROM marts.maturity_wall;');
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get('/api/warehouse/covenant-status', async (req, res) => {
    try {
      const data = await warehouse.query(`
        SELECT 
          covenant_name,
          threshold_value,
          current_value,
          compliance_status,
          headroom,
          measurement_date
        FROM raw.covenant_compliance 
        ORDER BY measurement_date DESC;
      `);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Enhanced lineage tracking endpoint
  app.get('/api/warehouse/lineage/:table', async (req, res) => {
    try {
      const { table } = req.params;
      const data = await warehouse.query(`
        SELECT 
          source_system,
          COUNT(*) as record_count,
          MIN(ingest_time) as earliest_ingest,
          MAX(ingest_time) as latest_ingest,
          transform_version,
          policy_tag
        FROM raw.${table}
        GROUP BY source_system, transform_version, policy_tag
        ORDER BY latest_ingest DESC;
      `);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Policy management endpoints
  app.get('/api/policies', async (req, res) => {
    try {
      const { policyEngine } = await import('./policy-engine');
      const policies = await policyEngine.getAllActivePolicies();
      res.json(policies);
    } catch (error) {
      log(`❌ Failed to fetch policies: ${(error as Error).message}`);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post('/api/policies', async (req, res) => {
    try {
      const { policyEngine } = await import('./policy-engine');
      const policy = await policyEngine.createPolicy(req.body);
      res.status(201).json(policy);
    } catch (error) {
      log(`❌ Failed to create policy: ${(error as Error).message}`);
      res.status(400).json({ error: (error as Error).message });
    }
  });

  app.get('/api/policies/:id', async (req, res) => {
    try {
      const { policyEngine } = await import('./policy-engine');
      const policy = await policyEngine.getPolicyById(req.params.id);
      if (!policy) {
        return res.status(404).json({ error: 'Policy not found' });
      }
      res.json(policy);
    } catch (error) {
      log(`❌ Failed to fetch policy: ${(error as Error).message}`);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Compliance Sentinel endpoint
  app.post('/api/compliance/status', async (req, res) => {
    try {
      const { policyEngine } = await import('./policy-engine');
      const { pageContext, userAction } = req.body;
      
      if (!pageContext) {
        return res.status(400).json({ error: 'pageContext is required' });
      }

      const complianceStatus = await policyEngine.runComplianceCheck(pageContext, userAction);
      res.json(complianceStatus);
    } catch (error) {
      log(`❌ Failed to run compliance check: ${(error as Error).message}`);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Real-time compliance check for specific pages
  app.post('/api/compliance/check/:page', async (req, res) => {
    try {
      const { policyEngine } = await import('./policy-engine');
      const { page } = req.params;
      const { userAction, additionalContext } = req.body;
      
      const pageContext = `${page}${additionalContext ? `-${additionalContext}` : ''}`;
      const complianceStatus = await policyEngine.runComplianceCheck(pageContext, userAction);
      
      res.json(complianceStatus);
    } catch (error) {
      log(`❌ Failed to run page compliance check: ${(error as Error).message}`);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${port}`);
    
    // Auto-initialize data on startup if not already present
    try {
      const cashCheck = await warehouse.query('SELECT COUNT(*) as count FROM raw.cash_positions;');
      if (cashCheck[0].count === 0) {
        log('🌱 No data found, auto-initializing treasury warehouse...');
        await seedTreasuryData();
        log('✅ Treasury data warehouse ready');
      } else {
        log('📊 Treasury data warehouse already initialized');
      }
    } catch (error) {
      log('🔄 Treasury warehouse will initialize on first data request');
    }
  });
})();
