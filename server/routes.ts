import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import authRoutes from './auth-routes';
import { 
  insertCashPositionSchema, 
  insertDebtInstrumentSchema,
  insertFxRateSchema,
  insertShareRepurchaseSchema,
  insertMarketDataSchema,
  insertRiskControlSchema,
  insertCashForecastSchema,
  insertDailyCashFlowSchema,
  insertCashFlowLineItemSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Cash & Liquidity endpoints
  app.get("/api/cash-positions", async (req, res) => {
    try {
      const positions = await storage.getAllCashPositions();
      res.json(positions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cash positions" });
    }
  });

  app.post("/api/cash-positions", async (req, res) => {
    try {
      const validatedData = insertCashPositionSchema.parse(req.body);
      const position = await storage.createCashPosition(validatedData);
      res.status(201).json(position);
    } catch (error) {
      res.status(400).json({ error: "Invalid cash position data" });
    }
  });

  app.get("/api/cash-forecasts", async (req, res) => {
    try {
      const scenario = req.query.scenario as string;
      const forecasts = scenario 
        ? await storage.getCashForecastsByScenario(scenario)
        : await storage.getAllCashForecasts();
      res.json(forecasts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cash forecasts" });
    }
  });

  // Daily Cash Flow & FCF Statement endpoints
  app.get("/api/daily-cash-flows", async (req, res) => {
    try {
      const dailyCashFlows = await storage.getAllDailyCashFlows();
      res.json(dailyCashFlows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch daily cash flows" });
    }
  });

  app.get("/api/daily-cash-flows/:date", async (req, res) => {
    try {
      const date = req.params.date;
      const dailyCashFlow = await storage.getDailyCashFlowByDate(date);
      if (!dailyCashFlow) {
        return res.status(404).json({ error: "Daily cash flow not found for date" });
      }
      res.json(dailyCashFlow);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch daily cash flow" });
    }
  });

  app.get("/api/cash-flow-line-items/:dailyCashFlowId", async (req, res) => {
    try {
      const dailyCashFlowId = req.params.dailyCashFlowId;
      const lineItems = await storage.getCashFlowLineItems(dailyCashFlowId);
      res.json(lineItems);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cash flow line items" });
    }
  });

  app.post("/api/daily-cash-flows", async (req, res) => {
    try {
      const validatedData = insertDailyCashFlowSchema.parse(req.body);
      const dailyCashFlow = await storage.createDailyCashFlow(validatedData);
      res.status(201).json(dailyCashFlow);
    } catch (error) {
      res.status(400).json({ error: "Invalid daily cash flow data" });
    }
  });

  // Debt & Capital Markets endpoints
  app.get("/api/debt-instruments", async (req, res) => {
    try {
      const instruments = await storage.getAllDebtInstruments();
      res.json(instruments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch debt instruments" });
    }
  });

  app.post("/api/debt-instruments", async (req, res) => {
    try {
      const validatedData = insertDebtInstrumentSchema.parse(req.body);
      const instrument = await storage.createDebtInstrument(validatedData);
      res.status(201).json(instrument);
    } catch (error) {
      res.status(400).json({ error: "Invalid debt instrument data" });
    }
  });

  // FX & Rates endpoints
  app.get("/api/fx-rates", async (req, res) => {
    try {
      const currencyPair = req.query.pair as string;
      const rates = currencyPair 
        ? await storage.getFxRatesByCurrencyPair(currencyPair)
        : await storage.getAllFxRates();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch FX rates" });
    }
  });

  app.post("/api/fx-rates", async (req, res) => {
    try {
      const validatedData = insertFxRateSchema.parse(req.body);
      const rate = await storage.createFxRate(validatedData);
      res.status(201).json(rate);
    } catch (error) {
      res.status(400).json({ error: "Invalid FX rate data" });
    }
  });

  // Share Repurchase endpoints
  app.get("/api/share-repurchase", async (req, res) => {
    try {
      const data = await storage.getShareRepurchaseData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch share repurchase data" });
    }
  });

  app.put("/api/share-repurchase", async (req, res) => {
    try {
      const validatedData = insertShareRepurchaseSchema.parse(req.body);
      const data = await storage.updateShareRepurchaseData(validatedData);
      res.json(data);
    } catch (error) {
      res.status(400).json({ error: "Invalid share repurchase data" });
    }
  });

  // Market Data endpoints
  app.get("/api/market-data", async (req, res) => {
    try {
      const dataType = req.query.type as string;
      const data = dataType 
        ? await storage.getMarketDataByType(dataType)
        : await storage.getAllMarketData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  // Risk & Controls endpoints
  app.get("/api/risk-controls", async (req, res) => {
    try {
      const category = req.query.category as string;
      const controls = category 
        ? await storage.getRiskControlsByCategory(category)
        : await storage.getAllRiskControls();
      res.json(controls);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch risk controls" });
    }
  });

  app.post("/api/risk-controls", async (req, res) => {
    try {
      const validatedData = insertRiskControlSchema.parse(req.body);
      const control = await storage.createRiskControl(validatedData);
      res.status(201).json(control);
    } catch (error) {
      res.status(400).json({ error: "Invalid risk control data" });
    }
  });

  // Automation Workflows endpoints
  app.get("/api/automation-workflows", async (req, res) => {
    try {
      const workflows = await storage.getAllAutomationWorkflows();
      res.json(workflows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch automation workflows" });
    }
  });

  app.put("/api/automation-workflows/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const workflow = await storage.updateAutomationWorkflow(id, req.body);
      res.json(workflow);
    } catch (error) {
      res.status(400).json({ error: "Failed to update automation workflow" });
    }
  });

  // Data Connections endpoints
  app.get("/api/data-connections", async (req, res) => {
    try {
      const connections = await storage.getAllDataConnections();
      res.json(connections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch data connections" });
    }
  });

  app.put("/api/data-connections/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const connection = await storage.updateDataConnection(id, req.body);
      res.json(connection);
    } catch (error) {
      res.status(400).json({ error: "Failed to update data connection" });
    }
  });

  // AI Copilot endpoints
  app.post("/api/copilot/query", async (req, res) => {
    try {
      const { query, type } = req.body;
      
      // Canned responses for AI copilot
      const responses: Record<string, string> = {
        'cash-drivers': "Based on Q4 analysis, your cash increase was driven by: (1) Strong operating cash flow of $380M (+15% vs Q3), (2) Reduced capex spend of $120M, and (3) EUR/USD favorable movement contributing $25M. Working capital was neutral with seasonal inventory build offset by improved collections.",
        'fx-impact': "Current FX exposure is generating a $12M headwind to earnings this quarter. EUR/USD decline from 1.10 to 1.08 is the primary driver. Your 78% hedge ratio is providing significant protection - unhedged exposure would result in ~$50M impact. Consider extending hedges given forward curve showing continued USD strength.",
        'debt-strategy': "Yes, I recommend refinancing your March 2024 maturity ($1.2B term loan). Current market conditions show: (1) Credit spreads 15bps tighter than your existing rate, (2) Strong demand for your credit profile, and (3) Fed pause creating favorable fixed-rate window. Target timing: January 2024 before potential market volatility.",
        'default': `I understand your question about "${query}". Let me analyze your current data and provide insights based on your treasury position and market conditions. Based on your current liquidity position of $4.8B and recent market movements, I recommend monitoring EUR/USD volatility and considering hedge adjustments for Q1 2024.`
      };

      const response = responses[type] || responses.default;
      
      res.json({ response, timestamp: new Date().toISOString() });
    } catch (error) {
      res.status(500).json({ error: "Failed to process copilot query" });
    }
  });

  // Board Pack Generation endpoint
  app.post("/api/board-pack/generate", async (req, res) => {
    try {
      const { sections } = req.body;
      
      const boardPackContent = {
        macroUpdate: "Federal Reserve maintains 5.25-5.50% target range with data-dependent approach for 2024. Credit spreads have tightened 5bps week-over-week on strong earnings momentum.",
        liquidityPosition: "Cash position strengthened to $2.4B (+3.2% MoM) driven by operating cash generation and favorable FX movements. Total liquidity stands at $4.8B with $2.0B revolving credit facility.",
        fxRatesUpdate: "EUR/USD declined 1.2% MoM to 1.0842, pressured by divergent monetary policy expectations. Current hedge ratio of 78% provided protection against $38M potential exposure.",
        shareRepurchaseProgress: "Executed $185M in December, bringing YTD total to $1.7B (57% of $3.0B authorization). On track to complete remaining $1.3B by Q2 2024 based on current execution pace.",
        timestamp: new Date().toISOString()
      };

      res.json(boardPackContent);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate board pack" });
    }
  });

  // Newsletter Generation endpoint
  app.post("/api/newsletter/fx-rates", async (req, res) => {
    try {
      const newsletter = {
        title: `${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} FX & Rates Summary`,
        keyMovements: "EUR/USD declined 1.2% MoM to 1.0842, pressured by divergent monetary policy expectations. The Fed maintained hawkish rhetoric while ECB signals potential dovish pivot in Q1 2024.",
        forwardOutlook: "12-month EUR/USD forward trading at 1.0695, implying 1.4% further USD strength. Market pricing 75bps of ECB cuts vs 25bps Fed cuts through 2024.",
        pnlImpact: "EUR exposure generated $12M headwind to earnings, partially offset by natural hedges in European operations.",
        timestamp: new Date().toISOString()
      };

      res.json(newsletter);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate newsletter" });
    }
  });

  // Auth and enterprise control routes
  app.use('/api/auth', authRoutes);

  // Seed enterprise data endpoint
  app.post('/api/seed-enterprise', async (req, res) => {
    try {
      const { seedEnterpriseData } = await import('./seed-enterprise');
      const result = await seedEnterpriseData();
      res.json({ message: 'Enterprise data seeded successfully', ...result });
    } catch (error) {
      res.status(500).json({ error: 'Failed to seed enterprise data' });
    }
  });

  // Initialize enterprise tenant and security
  app.post('/api/initialize-security', async (req, res) => {
    try {
      const { seedSecurityDemoData } = await import('./warehouse-init');
      const result = await seedSecurityDemoData();
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to initialize security demo data' });
    }
  });

  // Demo seeding and reset endpoints
  app.post('/api/demo/reset', async (req, res) => {
    try {
      const { demoSeeder } = await import('./demo-seed');
      const result = await demoSeeder.resetAndSeedDemo();
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Failed to reset demo environment',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.post('/api/demo/quick-seed', async (req, res) => {
    try {
      const { demoSeeder } = await import('./demo-seed');
      const result = await demoSeeder.quickSeed();
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Failed to quick seed demo data'
      });
    }
  });

  app.get('/api/demo/status', async (req, res) => {
    try {
      const { demoSeeder } = await import('./demo-seed');
      const status = await demoSeeder.getSeederStatus();
      res.json(status);
    } catch (error) {
      res.status(500).json({ 
        status: 'error',
        error: 'Failed to get demo status'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
