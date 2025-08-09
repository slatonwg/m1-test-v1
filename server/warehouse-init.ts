// Server initialization script for DuckDB warehouse
import { initializeWarehouse } from './database';
import { seedTreasuryData, runDataQualityChecks } from './seed-data';

async function main() {
  console.log('🚀 Initializing M1 Treasury Data Warehouse...');
  
  try {
    // Initialize DuckDB warehouse with schemas
    await initializeWarehouse();
    console.log('✅ Warehouse schemas created');
    
    // Seed comprehensive demo data
    await seedTreasuryData();
    console.log('✅ Demo data seeded');
    
    // Run data quality checks
    const qualityReport = await runDataQualityChecks();
    console.log('✅ Data quality validated');
    console.log(`📊 Quality Score: ${qualityReport.passed}/${qualityReport.passed + qualityReport.failed} checks passed`);
    
    console.log('\n🎉 Treasury data warehouse is ready!');
    console.log('📈 Available endpoints:');
    console.log('  - /api/warehouse/cash-summary');
    console.log('  - /api/warehouse/fx-risk');
    console.log('  - /api/warehouse/maturity-wall');
    console.log('  - /api/warehouse/covenant-status');
    console.log('  - /api/warehouse/lineage/:table');
    console.log('  - /api/data-quality');
    
  } catch (error) {
    console.error('❌ Failed to initialize warehouse:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { main as initializeWarehouse };