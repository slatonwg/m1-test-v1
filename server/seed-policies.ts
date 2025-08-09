import { warehouse } from './database';

export async function seedPolicies() {
  console.log('🔒 Seeding treasury policies...');

  const policies = [
    {
      id: 'pol-hedge-coverage-001',
      policy_name: 'Minimum Hedge Coverage Policy',
      policy_type: 'HEDGE_COVERAGE',
      policy_description: 'Requires minimum 50% hedge coverage for all FX exposures above $10M USD equivalent',
      approval_level: 'TREASURER',
      effective_date: '2025-01-01',
      review_date: '2025-12-31',
      policy_status: 'ACTIVE',
      policy_document_url: 'https://policies.company.com/pol-hedge-coverage-001',
      source_system: 'policy_system',
      ingest_time: new Date().toISOString(),
      transform_version: 'v1.0.0',
      policy_tag: 'governance_data',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'pol-counterparty-limits-001',
      policy_name: 'Counterparty Exposure Limits',
      policy_type: 'COUNTERPARTY_LIMIT',
      policy_description: 'Sets maximum exposure limits by counterparty credit rating and type',
      approval_level: 'CFO',
      effective_date: '2025-01-01',
      review_date: '2025-06-30',
      policy_status: 'ACTIVE',
      policy_document_url: 'https://policies.company.com/pol-counterparty-limits-001',
      source_system: 'policy_system',
      ingest_time: new Date().toISOString(),
      transform_version: 'v1.0.0',
      policy_tag: 'governance_data',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'pol-repurchase-limits-001',
      policy_name: 'Share Repurchase ADTV Limits',
      policy_type: 'REPURCHASE_LIMIT',
      policy_description: 'Limits daily repurchase activity to 20% of average daily trading volume',
      approval_level: 'BOARD',
      effective_date: '2025-01-01',
      review_date: '2025-03-31',
      policy_status: 'ACTIVE',
      policy_document_url: 'https://policies.company.com/pol-repurchase-limits-001',
      source_system: 'policy_system',
      ingest_time: new Date().toISOString(),
      transform_version: 'v1.0.0',
      policy_tag: 'governance_data',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'pol-blackout-calendar-001',
      policy_name: 'Earnings Blackout Calendar',
      policy_type: 'BLACKOUT_CALENDAR',
      policy_description: 'Prohibits trading and repurchase activities during earnings blackout periods',
      approval_level: 'CFO',
      effective_date: '2025-01-01',
      review_date: '2025-12-31',
      policy_status: 'ACTIVE',
      policy_document_url: 'https://policies.company.com/pol-blackout-calendar-001',
      source_system: 'policy_system',
      ingest_time: new Date().toISOString(),
      transform_version: 'v1.0.0',
      policy_tag: 'governance_data',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'pol-approval-thresholds-001',
      policy_name: 'Transaction Approval Thresholds',
      policy_type: 'APPROVAL_THRESHOLD',
      policy_description: 'Defines approval requirements for treasury transactions by amount and type',
      approval_level: 'RISK_COMMITTEE',
      effective_date: '2025-01-01',
      review_date: '2026-01-01',
      policy_status: 'ACTIVE',
      policy_document_url: 'https://policies.company.com/pol-approval-thresholds-001',
      source_system: 'policy_system',
      ingest_time: new Date().toISOString(),
      transform_version: 'v1.0.0',
      policy_tag: 'governance_data',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'pol-fx-exposure-001',
      policy_name: 'Foreign Exchange Exposure Policy',
      policy_type: 'FX_EXPOSURE',
      policy_description: 'Limits net FX exposure and defines hedging requirements by currency',
      approval_level: 'TREASURER',
      effective_date: '2025-01-01',
      review_date: '2025-07-01',
      policy_status: 'ACTIVE',
      policy_document_url: 'https://policies.company.com/pol-fx-exposure-001',
      source_system: 'policy_system',
      ingest_time: new Date().toISOString(),
      transform_version: 'v1.0.0',
      policy_tag: 'governance_data',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  for (const policy of policies) {
    await warehouse.execute(`
      INSERT INTO raw.treasury_policies (
        id, policy_name, policy_type, policy_description, approval_level,
        effective_date, review_date, policy_status, policy_document_url,
        source_system, ingest_time, transform_version, policy_tag,
        created_at, updated_at
      ) VALUES (
        '${policy.id}', '${policy.policy_name}', '${policy.policy_type}', '${policy.policy_description}',
        '${policy.approval_level}', '${policy.effective_date}', '${policy.review_date}',
        '${policy.policy_status}', '${policy.policy_document_url}',
        '${policy.source_system}', '${policy.ingest_time}', '${policy.transform_version}',
        '${policy.policy_tag}', '${policy.created_at}', '${policy.updated_at}'
      )
    `);
  }

  console.log(`✅ Seeded ${policies.length} treasury policies`);
}