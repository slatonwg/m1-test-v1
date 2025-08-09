import Database from 'duckdb';

let warehouseInstance: Database.Database | null = null;

class WarehouseConnection {
  private db: Database.Database;
  private connection: Database.Connection;

  constructor() {
    // Create in-memory database for development
    this.db = new Database.Database(':memory:');
    this.connection = this.db.connect();
    
    // Initialize schemas on startup
    this.initializeSchemas();
  }

  private initializeSchemas() {
    try {
      // Create schemas
      this.connection.exec('CREATE SCHEMA IF NOT EXISTS raw');
      this.connection.exec('CREATE SCHEMA IF NOT EXISTS staging'); 
      this.connection.exec('CREATE SCHEMA IF NOT EXISTS marts');
      
      console.log('✅ DuckDB schemas initialized');
    } catch (error) {
      console.error('❌ Failed to initialize schemas:', error);
    }
  }

  async query(sql: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.connection.all(sql, (err, result) => {
        if (err) {
          reject(err);
        } else {
          // Handle BigInt serialization properly
          const sanitizedResult = Array.isArray(result) ? result.map(row => {
            const sanitizedRow = { ...row };
            for (const key in sanitizedRow) {
              if (typeof sanitizedRow[key] === 'bigint') {
                sanitizedRow[key] = Number(sanitizedRow[key]);
              }
            }
            return sanitizedRow;
          }) : [];
          resolve(sanitizedResult);
        }
      });
    });
  }

  async execute(sql: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.connection.exec(sql, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  close() {
    if (this.connection) {
      this.connection.close();
    }
    if (this.db) {
      this.db.close();
    }
  }
}

export const warehouse = new WarehouseConnection();

export async function initializeWarehouse() {
  try {
    // Create all necessary tables for the treasury warehouse
    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.cash_positions (
        id VARCHAR PRIMARY KEY,
        account_id VARCHAR NOT NULL,
        position_date DATE NOT NULL,
        available_balance DECIMAL(18,2) NOT NULL,
        restricted_balance DECIMAL(18,2) NOT NULL,
        total_balance DECIMAL(18,2) NOT NULL,
        valuation_method VARCHAR(50),
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'treasury_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.accounts (
        id VARCHAR PRIMARY KEY,
        account_number VARCHAR(50) UNIQUE NOT NULL,
        bank_name VARCHAR(200) NOT NULL,
        account_type VARCHAR(50) NOT NULL,
        currency VARCHAR(3) NOT NULL,
        entity VARCHAR(100) NOT NULL,
        region VARCHAR(50) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'treasury_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.cash_forecasts (
        id VARCHAR PRIMARY KEY,
        entity VARCHAR(100) NOT NULL,
        forecast_date DATE NOT NULL,
        scenario VARCHAR(50) NOT NULL,
        cash_inflows DECIMAL(18,2) NOT NULL,
        cash_outflows DECIMAL(18,2) NOT NULL,
        net_cash_flow DECIMAL(18,2) NOT NULL,
        cumulative_cash DECIMAL(18,2) NOT NULL,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'treasury_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.fx_rates (
        id VARCHAR PRIMARY KEY,
        currency_pair VARCHAR(7) NOT NULL,
        spot_rate DECIMAL(12,6) NOT NULL,
        volatility DECIMAL(8,4) NOT NULL,
        rate_date DATE NOT NULL,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'market_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.trades (
        id VARCHAR PRIMARY KEY,
        trade_date DATE NOT NULL,
        maturity_date DATE NOT NULL,
        currency_pair VARCHAR(7) NOT NULL,
        notional DECIMAL(18,2) NOT NULL,
        rate DECIMAL(12,6) NOT NULL,
        trade_type VARCHAR(20) NOT NULL,
        counterparty VARCHAR(100) NOT NULL,
        status VARCHAR(20) DEFAULT 'Active',
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'treasury_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.bonds (
        id VARCHAR PRIMARY KEY,
        cusip VARCHAR(9),
        isin VARCHAR(12),
        issuer VARCHAR(200) NOT NULL,
        coupon_rate DECIMAL(8,4) NOT NULL,
        maturity_date DATE NOT NULL,
        face_value DECIMAL(18,2) NOT NULL,
        current_price DECIMAL(8,4) NOT NULL,
        yield_to_maturity DECIMAL(8,4) NOT NULL,
        credit_rating VARCHAR(10) NOT NULL,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'market_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.covenant_compliance (
        id VARCHAR PRIMARY KEY,
        covenant_name VARCHAR(200) NOT NULL,
        threshold_value DECIMAL(18,2) NOT NULL,
        current_value DECIMAL(18,2) NOT NULL,
        compliance_status VARCHAR(20) NOT NULL,
        headroom DECIMAL(18,2) NOT NULL,
        measurement_date DATE NOT NULL,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'covenant_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.counterparties (
        id VARCHAR PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        lei VARCHAR(20), -- Legal Entity Identifier
        swift_bic VARCHAR(11),
        credit_rating VARCHAR(10) NOT NULL,
        counterparty_type VARCHAR(50) NOT NULL, -- Bank, Corporation, Sovereign
        country VARCHAR(3) NOT NULL,
        sector VARCHAR(100),
        is_active BOOLEAN DEFAULT true,
        max_exposure_limit DECIMAL(18,2),
        current_exposure DECIMAL(18,2) DEFAULT 0,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'counterparty_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.credit_facilities (
        id VARCHAR PRIMARY KEY,
        facility_name VARCHAR(200) NOT NULL,
        facility_type VARCHAR(50) NOT NULL, -- Revolver, Term Loan, Commercial Paper
        committed_amount DECIMAL(18,2) NOT NULL,
        outstanding_amount DECIMAL(18,2) DEFAULT 0,
        available_amount DECIMAL(18,2) NOT NULL,
        margin DECIMAL(8,4) NOT NULL, -- Spread over benchmark in bps
        benchmark VARCHAR(20) NOT NULL, -- SOFR, LIBOR, Prime
        maturity_date DATE NOT NULL,
        currency VARCHAR(3) NOT NULL,
        lead_bank VARCHAR(200) NOT NULL,
        covenant_package VARCHAR(100),
        facility_status VARCHAR(20) DEFAULT 'Active',
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'facility_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.treasury_policies (
        id VARCHAR PRIMARY KEY,
        policy_name VARCHAR(200) NOT NULL,
        policy_type VARCHAR(50) NOT NULL, -- Investment, FX Hedging, Counterparty
        policy_description TEXT,
        approval_level VARCHAR(50) NOT NULL, -- Board, CFO, Treasurer
        effective_date DATE NOT NULL,
        review_date DATE,
        policy_status VARCHAR(20) DEFAULT 'Active',
        policy_document_url VARCHAR(500),
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'governance_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.business_calendars (
        id VARCHAR PRIMARY KEY,
        calendar_name VARCHAR(100) NOT NULL, -- NYSE, TARGET2, London, Tokyo
        holiday_date DATE NOT NULL,
        holiday_name VARCHAR(200) NOT NULL,
        country VARCHAR(3),
        market VARCHAR(50),
        is_bank_holiday BOOLEAN DEFAULT true,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'market_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.interest_rate_curves (
        id VARCHAR PRIMARY KEY,
        curve_name VARCHAR(100) NOT NULL, -- USD-SOFR, EUR-EURIBOR, GBP-SONIA
        currency VARCHAR(3) NOT NULL,
        tenor VARCHAR(10) NOT NULL, -- 1M, 3M, 6M, 1Y, 2Y, 5Y, 10Y, 30Y
        rate DECIMAL(8,4) NOT NULL,
        curve_date DATE NOT NULL,
        curve_type VARCHAR(50) DEFAULT 'Spot', -- Spot, Forward
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'market_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await warehouse.execute(`
      CREATE TABLE IF NOT EXISTS raw.fx_forward_points (
        id VARCHAR PRIMARY KEY,
        currency_pair VARCHAR(7) NOT NULL,
        tenor VARCHAR(10) NOT NULL,
        bid_points DECIMAL(12,6) NOT NULL,
        ask_points DECIMAL(12,6) NOT NULL,
        mid_points DECIMAL(12,6) NOT NULL,
        implied_yield DECIMAL(8,4),
        rate_date DATE NOT NULL,
        source_system VARCHAR(100) NOT NULL,
        ingest_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        transform_version VARCHAR(20) DEFAULT 'v1.0.0',
        policy_tag VARCHAR(50) DEFAULT 'market_data',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create business intelligence mart tables
    await warehouse.execute(`
      CREATE OR REPLACE VIEW marts.cash_summary AS
      SELECT 
        DATE_TRUNC('week', position_date) as week_start,
        SUM(available_balance) as total_available,
        SUM(restricted_balance) as total_restricted,
        SUM(total_balance) as total_cash,
        COUNT(DISTINCT account_id) as account_count,
        AVG(total_balance) as avg_balance,
        'marts.cash_summary' as model_name,
        CURRENT_TIMESTAMP as calculated_at
      FROM raw.cash_positions
      WHERE position_date >= CURRENT_DATE - INTERVAL '13 weeks'
      GROUP BY DATE_TRUNC('week', position_date)
      ORDER BY week_start DESC;
    `);

    await warehouse.execute(`
      CREATE OR REPLACE VIEW marts.fx_risk_summary AS
      SELECT 
        SUBSTR(currency_pair, 1, 3) as base_currency,
        SUBSTR(currency_pair, 5, 3) as quote_currency,
        AVG(spot_rate) as avg_rate,
        MAX(spot_rate) - MIN(spot_rate) as daily_range,
        AVG(volatility) as avg_volatility,
        COUNT(*) as observation_count,
        'marts.fx_risk_summary' as model_name,
        CURRENT_TIMESTAMP as calculated_at
      FROM raw.fx_rates
      WHERE rate_date >= CURRENT_DATE - 30
      GROUP BY SUBSTR(currency_pair, 1, 3), SUBSTR(currency_pair, 5, 3)
      ORDER BY avg_volatility DESC;
    `);

    await warehouse.execute(`
      CREATE OR REPLACE VIEW marts.maturity_wall AS
      SELECT 
        DATE_TRUNC('month', maturity_date) as maturity_month,
        trade_type,
        COUNT(*) as trade_count,
        SUM(notional) as total_notional,
        AVG(rate) as avg_rate,
        'marts.maturity_wall' as model_name,
        CURRENT_TIMESTAMP as calculated_at
      FROM raw.trades
      WHERE status = 'Active'
      GROUP BY DATE_TRUNC('month', maturity_date), trade_type
      ORDER BY maturity_month;
    `);

    console.log('✅ Treasury warehouse tables and mart views created successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize warehouse:', error);
    throw error;
  }
}