import { initializeWarehouse, warehouse } from './database';

export async function seedTreasuryData(): Promise<void> {
  console.log('🌱 Seeding comprehensive treasury data...');
  
  try {
    await initializeWarehouse();
    
    // Clear existing data to avoid duplicates
    await clearExistingData();
    
    // Seed demo data with proper lineage tracking
    await seedAccounts();
    await seedCashPositions();
    await seedCashForecasts();
    await seedFXRates();
    await seedTrades();
    await seedBonds();
    await seedCovenantCompliance();
    
    console.log('✅ All treasury data seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
}

async function clearExistingData(): Promise<void> {
  try {
    const tables = ['covenant_compliance', 'bonds', 'trades', 'fx_rates', 'cash_forecasts', 'cash_positions', 'accounts'];
    for (const table of tables) {
      try {
        await warehouse.execute(`DELETE FROM raw.${table}`);
      } catch (error) {
        // Table might not exist yet, ignore error
      }
    }
  } catch (error) {
    // Ignore clearing errors on first run
  }
}

async function seedAccounts(): Promise<void> {
  const accounts = [
    {
      id: 'acc-001', account_number: 'JPM-USD-001', bank_name: 'JPMorgan Chase',
      account_type: 'Operating', currency: 'USD', entity: 'Parent Corp',
      region: 'North America', source_system: 'bank_feeds'
    },
    {
      id: 'acc-002', account_number: 'CITI-EUR-001', bank_name: 'Citibank',
      account_type: 'Operating', currency: 'EUR', entity: 'European Sub',
      region: 'Europe', source_system: 'bank_feeds'
    },
    {
      id: 'acc-003', account_number: 'HSBC-GBP-001', bank_name: 'HSBC',
      account_type: 'Investment', currency: 'GBP', entity: 'UK Sub',
      region: 'Europe', source_system: 'bank_feeds'
    }
  ];

  for (const acc of accounts) {
    await warehouse.execute(`
      INSERT INTO raw.accounts VALUES (
        '${acc.id}', '${acc.account_number}', '${acc.bank_name}', 
        '${acc.account_type}', '${acc.currency}', '${acc.entity}', 
        '${acc.region}', true, '${acc.source_system}',
        CURRENT_TIMESTAMP, 'v1.0.0', 'treasury_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedCashPositions(): Promise<void> {
  const positions = [
    {
      id: 'pos-001', account_id: 'acc-001', position_date: '2025-08-09',
      available_balance: 50000000, restricted_balance: 5000000, total_balance: 55000000
    },
    {
      id: 'pos-002', account_id: 'acc-002', position_date: '2025-08-09',
      available_balance: 25000000, restricted_balance: 2500000, total_balance: 27500000
    },
    {
      id: 'pos-003', account_id: 'acc-003', position_date: '2025-08-09',
      available_balance: 15000000, restricted_balance: 1500000, total_balance: 16500000
    }
  ];

  for (const pos of positions) {
    await warehouse.execute(`
      INSERT INTO raw.cash_positions VALUES (
        '${pos.id}', '${pos.account_id}', '${pos.position_date}',
        ${pos.available_balance}, ${pos.restricted_balance}, ${pos.total_balance},
        'Mark-to-Market', 'treasury_system',
        CURRENT_TIMESTAMP, 'v1.0.0', 'treasury_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedCashForecasts(): Promise<void> {
  const forecasts = [
    {
      id: 'fcst-001', entity: 'Parent Corp', forecast_date: '2025-08-16', scenario: 'Base',
      inflows: 12000000, outflows: 8000000, net: 4000000, cumulative: 59000000
    },
    {
      id: 'fcst-002', entity: 'Parent Corp', forecast_date: '2025-08-23', scenario: 'Base',
      inflows: 15000000, outflows: 10000000, net: 5000000, cumulative: 64000000
    },
    {
      id: 'fcst-003', entity: 'European Sub', forecast_date: '2025-08-16', scenario: 'Base',
      inflows: 8000000, outflows: 6000000, net: 2000000, cumulative: 29500000
    }
  ];

  for (const fcst of forecasts) {
    await warehouse.execute(`
      INSERT INTO raw.cash_forecasts VALUES (
        '${fcst.id}', '${fcst.entity}', '${fcst.forecast_date}', '${fcst.scenario}',
        ${fcst.inflows}, ${fcst.outflows}, ${fcst.net}, ${fcst.cumulative},
        'erp_system', CURRENT_TIMESTAMP, 'v1.0.0', 'treasury_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedFXRates(): Promise<void> {
  const rates = [
    { id: 'fx-001', pair: 'EUR/USD', rate: 1.0847, volatility: 0.0085, date: '2025-08-09' },
    { id: 'fx-002', pair: 'USD/JPY', rate: 150.25, volatility: 0.0125, date: '2025-08-09' },
    { id: 'fx-003', pair: 'GBP/USD', rate: 1.2654, volatility: 0.0095, date: '2025-08-09' },
    { id: 'fx-004', pair: 'USD/CHF', rate: 0.8725, volatility: 0.0065, date: '2025-08-09' }
  ];

  for (const rate of rates) {
    await warehouse.execute(`
      INSERT INTO raw.fx_rates VALUES (
        '${rate.id}', '${rate.pair}', ${rate.rate}, ${rate.volatility}, '${rate.date}',
        'bloomberg_api', CURRENT_TIMESTAMP, 'v1.0.0', 'market_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedTrades(): Promise<void> {
  const trades = [
    {
      id: 'trade-001', trade_date: '2025-08-01', maturity_date: '2025-11-01',
      pair: 'EUR/USD', notional: 10000000, rate: 1.0850, type: 'Forward',
      counterparty: 'JPMorgan Chase'
    },
    {
      id: 'trade-002', trade_date: '2025-07-15', maturity_date: '2025-10-15',
      pair: 'GBP/USD', notional: 5000000, rate: 1.2660, type: 'Forward',
      counterparty: 'Goldman Sachs'
    }
  ];

  for (const trade of trades) {
    await warehouse.execute(`
      INSERT INTO raw.trades VALUES (
        '${trade.id}', '${trade.trade_date}', '${trade.maturity_date}',
        '${trade.pair}', ${trade.notional}, ${trade.rate}, '${trade.type}',
        '${trade.counterparty}', 'Active',
        'trading_system', CURRENT_TIMESTAMP, 'v1.0.0', 'treasury_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedBonds(): Promise<void> {
  const bonds = [
    {
      id: 'bond-001', cusip: '037833100', isin: 'US0378331005', issuer: 'Apple Inc',
      coupon: 3.25, maturity: '2029-08-15', face_value: 100000000,
      price: 98.50, ytm: 3.45, rating: 'AAA'
    },
    {
      id: 'bond-002', cusip: '594918104', isin: 'US5949181045', issuer: 'Microsoft Corp',
      coupon: 2.875, maturity: '2030-02-06', face_value: 50000000,
      price: 97.25, ytm: 3.12, rating: 'AAA'
    }
  ];

  for (const bond of bonds) {
    await warehouse.execute(`
      INSERT INTO raw.bonds VALUES (
        '${bond.id}', '${bond.cusip}', '${bond.isin}', '${bond.issuer}',
        ${bond.coupon}, '${bond.maturity}', ${bond.face_value},
        ${bond.price}, ${bond.ytm}, '${bond.rating}',
        'bloomberg_api', CURRENT_TIMESTAMP, 'v1.0.0', 'market_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedCovenantCompliance(): Promise<void> {
  const covenants = [
    {
      id: 'cov-001', name: 'Debt-to-EBITDA Ratio', threshold: 3.50, current: 2.85,
      status: 'COMPLIANT', headroom: 0.65, date: '2025-06-30'
    },
    {
      id: 'cov-002', name: 'Interest Coverage Ratio', threshold: 3.00, current: 4.25,
      status: 'COMPLIANT', headroom: 1.25, date: '2025-06-30'
    },
    {
      id: 'cov-003', name: 'Minimum Cash Balance', threshold: 100000000, current: 150000000,
      status: 'COMPLIANT', headroom: 50000000, date: '2025-08-09'
    }
  ];

  for (const cov of covenants) {
    await warehouse.execute(`
      INSERT INTO raw.covenant_compliance VALUES (
        '${cov.id}', '${cov.name}', ${cov.threshold}, ${cov.current},
        '${cov.status}', ${cov.headroom}, '${cov.date}',
        'covenant_system', CURRENT_TIMESTAMP, 'v1.0.0', 'covenant_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

export interface DataQualityCheck {
  name: string;
  status: string;
  details?: string;
}

export interface DataQualityReport {
  passed: number;
  failed: number;
  checks: DataQualityCheck[];
}

export async function runDataQualityChecks(): Promise<DataQualityReport> {
  console.log('🔍 Running data quality checks...');
  
  const checks: DataQualityCheck[] = [];
  
  try {
    // Check 1: Cash balance reconciliation
    const balanceCheck = await warehouse.query(`
      SELECT COUNT(*) as errors
      FROM raw.cash_positions 
      WHERE available_balance + restricted_balance != total_balance
    `);
    
    checks.push({
      name: 'Cash Balance Reconciliation',
      status: balanceCheck[0].errors === 0 ? 'PASS' : 'FAIL',
      details: balanceCheck[0].errors > 0 ? `${balanceCheck[0].errors} balance mismatches found` : undefined
    });
    
    // Check 2: FX rate data completeness
    const fxCheck = await warehouse.query(`
      SELECT COUNT(*) as rate_count
      FROM raw.fx_rates 
      WHERE rate_date = CURRENT_DATE - 1
    `);
    
    checks.push({
      name: 'FX Rate Data Completeness',
      status: fxCheck[0].rate_count > 0 ? 'PASS' : 'WARN',
      details: fxCheck[0].rate_count === 0 ? 'No FX rates for previous business day' : undefined
    });
    
    // Check 3: Covenant compliance integrity
    const covenantCheck = await warehouse.query(`
      SELECT COUNT(*) as covenant_count
      FROM raw.covenant_compliance
    `);
    
    checks.push({
      name: 'Covenant Compliance Integrity',
      status: covenantCheck[0].covenant_count > 0 ? 'PASS' : 'WARN',
      details: covenantCheck[0].covenant_count === 0 ? 'No covenant data available' : undefined
    });
    
  } catch (error) {
    checks.push({
      name: 'Covenant Compliance Integrity',
      status: 'ERROR',
      details: (error as Error).message
    });
  }
  
  const passed = checks.filter(c => c.status === 'PASS').length;
  const failed = checks.filter(c => c.status === 'FAIL' || c.status === 'ERROR').length;
  
  console.log(`✅ Data quality checks completed: ${passed} passed, ${failed} failed`);
  
  return { passed, failed, checks };
}