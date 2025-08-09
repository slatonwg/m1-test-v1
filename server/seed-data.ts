import { initializeWarehouse, warehouse } from './database';
import { seedPolicies } from './seed-policies';

export async function seedTreasuryData(): Promise<void> {
  console.log('🌱 Seeding comprehensive treasury data...');
  
  try {
    await initializeWarehouse();
    
    // Clear existing data to avoid duplicates
    await clearExistingData();
    
    // Seed demo data with proper lineage tracking
    await seedAccounts();
    await seedCounterparties();
    await seedCreditFacilities();
    await seedTreasuryPolicies();
    await seedPolicies();
    await seedBusinessCalendars();
    await seedInterestRateCurves();
    await seedFXForwardPoints();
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
    const tables = [
      'fx_forward_points', 'interest_rate_curves', 'business_calendars', 
      'treasury_policies', 'credit_facilities', 'counterparties',
      'covenant_compliance', 'bonds', 'trades', 'fx_rates', 
      'cash_forecasts', 'cash_positions', 'accounts'
    ];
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
  const entities = ['Parent Corp', 'European Sub', 'UK Sub', 'APAC Sub'];
  const scenarios = ['Base', 'Upside', 'Downside'];
  const today = new Date('2025-08-09');
  
  // Generate 13-week detailed cash forecasts
  for (let week = 0; week < 13; week++) {
    const forecastDate = new Date(today);
    forecastDate.setDate(today.getDate() + (week * 7));
    const dateStr = forecastDate.toISOString().split('T')[0];
    
    for (const entity of entities) {
      for (const scenario of scenarios) {
        const entityMultiplier = entity === 'Parent Corp' ? 1.0 : 
                                entity === 'European Sub' ? 0.6 : 
                                entity === 'UK Sub' ? 0.4 : 0.3;
        
        const scenarioMultiplier = scenario === 'Base' ? 1.0 : 
                                  scenario === 'Upside' ? 1.2 : 0.8;
        
        // Realistic weekly cash flow patterns
        const baseInflows = (25000000 + Math.sin(week * 0.5) * 5000000) * entityMultiplier * scenarioMultiplier;
        const baseOutflows = (18000000 + Math.cos(week * 0.3) * 3000000) * entityMultiplier * scenarioMultiplier;
        
        // Add some seasonality and randomness
        const seasonalFactor = 1 + Math.sin((week / 13) * 2 * Math.PI) * 0.1;
        const inflows = Math.round(baseInflows * seasonalFactor);
        const outflows = Math.round(baseOutflows * seasonalFactor);
        const netFlow = inflows - outflows;
        
        // Calculate cumulative cash (starting from current position)
        const startingCash = entity === 'Parent Corp' ? 55000000 : 
                           entity === 'European Sub' ? 27500000 : 
                           entity === 'UK Sub' ? 16500000 : 8000000;
        const cumulative = startingCash + (netFlow * (week + 1));
        
        const id = `fcst-${entity.replace(' ', '')}-${scenario}-w${week.toString().padStart(2, '0')}`;
        
        await warehouse.execute(`
          INSERT INTO raw.cash_forecasts VALUES (
            '${id}', '${entity}', '${dateStr}', '${scenario}',
            ${inflows}, ${outflows}, ${netFlow}, ${cumulative},
            'erp_system', CURRENT_TIMESTAMP, 'v1.0.0', 'treasury_data',
            CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          )
        `);
      }
    }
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
    },
    {
      id: 'bond-003', cusip: '40412CTQ5', isin: 'US40412CTQ57', issuer: 'Goldman Sachs Group Inc',
      coupon: 4.125, maturity: '2026-11-15', face_value: 75000000,
      price: 99.75, ytm: 4.18, rating: 'A-'
    },
    {
      id: 'bond-004', cusip: '46625HJX4', isin: 'US46625HJX49', issuer: 'JPMorgan Chase & Co',
      coupon: 3.875, maturity: '2027-09-10', face_value: 200000000,
      price: 98.25, ytm: 4.05, rating: 'A+'
    },
    {
      id: 'bond-005', cusip: '172967MR9', isin: 'US172967MR92', issuer: 'Citigroup Inc',
      coupon: 4.65, maturity: '2028-07-30', face_value: 150000000,
      price: 101.20, ytm: 4.42, rating: 'A+'
    },
    {
      id: 'bond-006', cusip: '38141GXK1', isin: 'US38141GXK15', issuer: 'Goldman Sachs Group Inc',
      coupon: 5.15, maturity: '2032-05-15', face_value: 100000000,
      price: 102.85, ytm: 4.78, rating: 'A-'
    },
    {
      id: 'bond-007', cusip: '02079K305', isin: 'US02079K3059', issuer: 'Alphabet Inc',
      coupon: 2.25, maturity: '2060-08-15', face_value: 300000000,
      price: 65.40, ytm: 4.25, rating: 'AA+'
    },
    {
      id: 'bond-008', cusip: '931142EQ3', isin: 'US931142EQ38', issuer: 'Walmart Inc',
      coupon: 3.95, maturity: '2035-06-28', face_value: 125000000,
      price: 96.10, ytm: 4.35, rating: 'AA'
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

async function seedCounterparties(): Promise<void> {
  const counterparties = [
    {
      id: 'cp-001', name: 'JPMorgan Chase Bank N.A.', lei: 'IYPNPVKTFXS2IIWOZM72',
      swift_bic: 'CHASUS33', credit_rating: 'A+', type: 'Bank', country: 'USA',
      sector: 'Financial Services', max_exposure: 2000000000
    },
    {
      id: 'cp-002', name: 'Citibank N.A.', lei: 'E57ODZWZ7FF32TWEFA76',
      swift_bic: 'CITIUS33', credit_rating: 'A+', type: 'Bank', country: 'USA',
      sector: 'Financial Services', max_exposure: 1500000000
    },
    {
      id: 'cp-003', name: 'HSBC Bank plc', lei: 'MP6I5ZYZBEU3UXPYFY54',
      swift_bic: 'HBUKGB4B', credit_rating: 'A', type: 'Bank', country: 'GBR',
      sector: 'Financial Services', max_exposure: 1000000000
    },
    {
      id: 'cp-004', name: 'Goldman Sachs Bank USA', lei: 'NQQ6TQJIOMGR2NAIIQY3',
      swift_bic: 'GSCMUS33', credit_rating: 'A-', type: 'Bank', country: 'USA',
      sector: 'Investment Banking', max_exposure: 800000000
    }
  ];

  for (const cp of counterparties) {
    await warehouse.execute(`
      INSERT INTO raw.counterparties VALUES (
        '${cp.id}', '${cp.name}', '${cp.lei}', '${cp.swift_bic}',
        '${cp.credit_rating}', '${cp.type}', '${cp.country}', '${cp.sector}',
        true, ${cp.max_exposure}, 0, 'counterparty_system',
        CURRENT_TIMESTAMP, 'v1.0.0', 'counterparty_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedCreditFacilities(): Promise<void> {
  const facilities = [
    {
      id: 'fac-001', name: 'Senior Revolving Credit Facility', type: 'Revolver',
      committed: 1000000000, outstanding: 250000000, margin: 125, benchmark: 'SOFR',
      maturity: '2028-12-15', currency: 'USD', lead_bank: 'JPMorgan Chase'
    },
    {
      id: 'fac-002', name: 'Term Loan A', type: 'Term Loan',
      committed: 500000000, outstanding: 500000000, margin: 150, benchmark: 'SOFR',
      maturity: '2027-06-30', currency: 'USD', lead_bank: 'Citibank'
    },
    {
      id: 'fac-003', name: 'Commercial Paper Program', type: 'Commercial Paper',
      committed: 750000000, outstanding: 200000000, margin: 85, benchmark: 'SOFR',
      maturity: '2026-01-15', currency: 'USD', lead_bank: 'Goldman Sachs'
    },
    {
      id: 'fac-004', name: 'EUR Revolving Credit Facility', type: 'Revolver',
      committed: 400000000, outstanding: 100000000, margin: 140, benchmark: 'EURIBOR',
      maturity: '2028-09-30', currency: 'EUR', lead_bank: 'HSBC'
    }
  ];

  for (const fac of facilities) {
    const available = fac.committed - fac.outstanding;
    await warehouse.execute(`
      INSERT INTO raw.credit_facilities VALUES (
        '${fac.id}', '${fac.name}', '${fac.type}', ${fac.committed},
        ${fac.outstanding}, ${available}, ${fac.margin / 10000}, '${fac.benchmark}',
        '${fac.maturity}', '${fac.currency}', '${fac.lead_bank}',
        'Standard Covenant Package', 'Active', 'facility_system',
        CURRENT_TIMESTAMP, 'v1.0.0', 'facility_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedTreasuryPolicies(): Promise<void> {
  const policies = [
    {
      id: 'pol-001', name: 'Investment Policy Statement', type: 'Investment',
      description: 'Guidelines for short-term investment of excess cash',
      approval: 'Board', effective: '2024-01-01', review: '2025-01-01'
    },
    {
      id: 'pol-002', name: 'FX Hedging Policy', type: 'FX Hedging',
      description: 'Framework for managing foreign exchange exposures',
      approval: 'CFO', effective: '2024-03-15', review: '2024-12-31'
    },
    {
      id: 'pol-003', name: 'Counterparty Risk Policy', type: 'Counterparty',
      description: 'Limits and criteria for financial counterparty selection',
      approval: 'Board', effective: '2024-06-01', review: '2025-06-01'
    }
  ];

  for (const pol of policies) {
    await warehouse.execute(`
      INSERT INTO raw.treasury_policies VALUES (
        '${pol.id}', '${pol.name}', '${pol.type}', '${pol.description}',
        '${pol.approval}', '${pol.effective}', '${pol.review}', 'Active',
        'https://intranet.company.com/policies/${pol.id}', 'policy_system',
        CURRENT_TIMESTAMP, 'v1.0.0', 'governance_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedBusinessCalendars(): Promise<void> {
  const holidays = [
    // NYSE 2025 holidays
    { id: 'nyse-001', calendar: 'NYSE', date: '2025-01-01', name: 'New Years Day', country: 'USA', market: 'Equity' },
    { id: 'nyse-002', calendar: 'NYSE', date: '2025-01-20', name: 'Martin Luther King Jr. Day', country: 'USA', market: 'Equity' },
    { id: 'nyse-003', calendar: 'NYSE', date: '2025-02-17', name: 'Presidents Day', country: 'USA', market: 'Equity' },
    { id: 'nyse-004', calendar: 'NYSE', date: '2025-04-18', name: 'Good Friday', country: 'USA', market: 'Equity' },
    { id: 'nyse-005', calendar: 'NYSE', date: '2025-05-26', name: 'Memorial Day', country: 'USA', market: 'Equity' },
    { id: 'nyse-006', calendar: 'NYSE', date: '2025-06-19', name: 'Juneteenth', country: 'USA', market: 'Equity' },
    { id: 'nyse-007', calendar: 'NYSE', date: '2025-07-04', name: 'Independence Day', country: 'USA', market: 'Equity' },
    { id: 'nyse-008', calendar: 'NYSE', date: '2025-09-01', name: 'Labor Day', country: 'USA', market: 'Equity' },
    { id: 'nyse-009', calendar: 'NYSE', date: '2025-11-27', name: 'Thanksgiving', country: 'USA', market: 'Equity' },
    { id: 'nyse-010', calendar: 'NYSE', date: '2025-12-25', name: 'Christmas Day', country: 'USA', market: 'Equity' },
    
    // TARGET2 2025 holidays
    { id: 'ecb-001', calendar: 'TARGET2', date: '2025-01-01', name: 'New Years Day', country: 'EUR', market: 'Money Market' },
    { id: 'ecb-002', calendar: 'TARGET2', date: '2025-04-18', name: 'Good Friday', country: 'EUR', market: 'Money Market' },
    { id: 'ecb-003', calendar: 'TARGET2', date: '2025-04-21', name: 'Easter Monday', country: 'EUR', market: 'Money Market' },
    { id: 'ecb-004', calendar: 'TARGET2', date: '2025-05-01', name: 'Labour Day', country: 'EUR', market: 'Money Market' },
    { id: 'ecb-005', calendar: 'TARGET2', date: '2025-12-25', name: 'Christmas Day', country: 'EUR', market: 'Money Market' },
    { id: 'ecb-006', calendar: 'TARGET2', date: '2025-12-26', name: 'Boxing Day', country: 'EUR', market: 'Money Market' },
    
    // London 2025 holidays
    { id: 'lon-001', calendar: 'London', date: '2025-01-01', name: 'New Years Day', country: 'GBR', market: 'Money Market' },
    { id: 'lon-002', calendar: 'London', date: '2025-04-18', name: 'Good Friday', country: 'GBR', market: 'Money Market' },
    { id: 'lon-003', calendar: 'London', date: '2025-04-21', name: 'Easter Monday', country: 'GBR', market: 'Money Market' },
    { id: 'lon-004', calendar: 'London', date: '2025-05-05', name: 'Early May Bank Holiday', country: 'GBR', market: 'Money Market' },
    { id: 'lon-005', calendar: 'London', date: '2025-05-26', name: 'Spring Bank Holiday', country: 'GBR', market: 'Money Market' },
    { id: 'lon-006', calendar: 'London', date: '2025-08-25', name: 'Summer Bank Holiday', country: 'GBR', market: 'Money Market' },
    { id: 'lon-007', calendar: 'London', date: '2025-12-25', name: 'Christmas Day', country: 'GBR', market: 'Money Market' },
    { id: 'lon-008', calendar: 'London', date: '2025-12-26', name: 'Boxing Day', country: 'GBR', market: 'Money Market' }
  ];

  for (const holiday of holidays) {
    await warehouse.execute(`
      INSERT INTO raw.business_calendars VALUES (
        '${holiday.id}', '${holiday.calendar}', '${holiday.date}', '${holiday.name}',
        '${holiday.country}', '${holiday.market}', true, 'calendar_system',
        CURRENT_TIMESTAMP, 'v1.0.0', 'market_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedInterestRateCurves(): Promise<void> {
  const curves = [
    // USD SOFR Curve as of 2025-08-09
    { currency: 'USD', curve: 'USD-SOFR', tenor: '1M', rate: 4.85 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '3M', rate: 4.78 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '6M', rate: 4.72 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '1Y', rate: 4.65 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '2Y', rate: 4.35 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '5Y', rate: 4.25 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '10Y', rate: 4.45 },
    { currency: 'USD', curve: 'USD-SOFR', tenor: '30Y', rate: 4.75 },
    
    // EUR EURIBOR Curve
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '1M', rate: 3.35 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '3M', rate: 3.28 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '6M', rate: 3.22 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '1Y', rate: 3.15 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '2Y', rate: 2.95 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '5Y', rate: 2.85 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '10Y', rate: 3.05 },
    { currency: 'EUR', curve: 'EUR-EURIBOR', tenor: '30Y', rate: 3.35 },
    
    // GBP SONIA Curve
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '1M', rate: 5.25 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '3M', rate: 5.18 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '6M', rate: 5.12 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '1Y', rate: 5.05 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '2Y', rate: 4.85 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '5Y', rate: 4.75 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '10Y', rate: 4.95 },
    { currency: 'GBP', curve: 'GBP-SONIA', tenor: '30Y', rate: 5.25 }
  ];

  for (const curve of curves) {
    const id = `${curve.currency.toLowerCase()}-${curve.tenor.toLowerCase()}-${Date.now()}`;
    await warehouse.execute(`
      INSERT INTO raw.interest_rate_curves VALUES (
        '${id}', '${curve.curve}', '${curve.currency}', '${curve.tenor}',
        ${curve.rate}, '2025-08-09', 'Spot', 'bloomberg_api',
        CURRENT_TIMESTAMP, 'v1.0.0', 'market_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}

async function seedFXForwardPoints(): Promise<void> {
  const forwardPoints = [
    // EUR/USD Forward Points
    { pair: 'EUR/USD', tenor: '1M', bid: -12.5, ask: -11.8, mid: -12.15, yield: 0.85 },
    { pair: 'EUR/USD', tenor: '3M', bid: -38.2, ask: -37.1, mid: -37.65, yield: 1.25 },
    { pair: 'EUR/USD', tenor: '6M', bid: -76.8, ask: -75.2, mid: -76.0, yield: 1.45 },
    { pair: 'EUR/USD', tenor: '1Y', bid: -155.5, ask: -153.2, mid: -154.35, yield: 1.65 },
    
    // GBP/USD Forward Points
    { pair: 'GBP/USD', tenor: '1M', bid: -8.2, ask: -7.6, mid: -7.9, yield: 0.45 },
    { pair: 'GBP/USD', tenor: '3M', bid: -25.1, ask: -24.3, mid: -24.7, yield: 0.65 },
    { pair: 'GBP/USD', tenor: '6M', bid: -51.2, ask: -49.8, mid: -50.5, yield: 0.75 },
    { pair: 'GBP/USD', tenor: '1Y', bid: -104.5, ask: -102.1, mid: -103.3, yield: 0.85 },
    
    // USD/JPY Forward Points
    { pair: 'USD/JPY', tenor: '1M', bid: 42.5, ask: 43.2, mid: 42.85, yield: -1.25 },
    { pair: 'USD/JPY', tenor: '3M', bid: 128.8, ask: 130.5, mid: 129.65, yield: -1.45 },
    { pair: 'USD/JPY', tenor: '6M', bid: 260.2, ask: 263.1, mid: 261.65, yield: -1.65 },
    { pair: 'USD/JPY', tenor: '1Y', bid: 525.5, ask: 530.2, mid: 527.85, yield: -1.85 },
    
    // USD/CHF Forward Points
    { pair: 'USD/CHF', tenor: '1M', bid: 15.2, ask: 15.8, mid: 15.5, yield: -0.55 },
    { pair: 'USD/CHF', tenor: '3M', bid: 46.1, ask: 47.2, mid: 46.65, yield: -0.75 },
    { pair: 'USD/CHF', tenor: '6M', bid: 93.5, ask: 95.1, mid: 94.3, yield: -0.95 },
    { pair: 'USD/CHF', tenor: '1Y', bid: 189.2, ask: 192.5, mid: 190.85, yield: -1.15 }
  ];

  for (const fp of forwardPoints) {
    const id = `fp-${fp.pair.replace('/', '')}-${fp.tenor}-${Date.now()}`;
    await warehouse.execute(`
      INSERT INTO raw.fx_forward_points VALUES (
        '${id}', '${fp.pair}', '${fp.tenor}', ${fp.bid}, ${fp.ask}, ${fp.mid},
        ${fp.yield}, '2025-08-09', 'fx_system',
        CURRENT_TIMESTAMP, 'v1.0.0', 'market_data',
        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);
  }
}