import { test, expect } from '@playwright/test';

test.describe('Treasury Management Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Initialize demo data before each test
    await page.goto('/');
    await page.click('[data-testid="reset-demo-button"]');
    await page.waitForResponse('**/api/initialize-data');
  });

  test('1. Load Dashboard - Treasury Overview', async ({ page }) => {
    await page.goto('/');
    
    // Verify dashboard loads with key metrics
    await expect(page.locator('[data-testid="cash-balance"]')).toBeVisible();
    await expect(page.locator('[data-testid="fx-exposure"]')).toBeVisible();
    await expect(page.locator('[data-testid="debt-maturity"]')).toBeVisible();
    
    // Check for treasury metrics
    await expect(page.locator('text=Cash & Liquidity')).toBeVisible();
    await expect(page.locator('text=FX & Rates')).toBeVisible();
    await expect(page.locator('text=Debt Capital Markets')).toBeVisible();
    
    // Verify data loads from warehouse
    await page.waitForSelector('[data-testid="loading-spinner"]', { state: 'hidden' });
    await expect(page.locator('[data-testid="cash-balance"]')).toContainText('$');
    
    console.log('✓ Dashboard loaded successfully with treasury metrics');
  });

  test('2. Upload Debt Schedule - Import Bond Data', async ({ page }) => {
    await page.goto('/debt');
    
    // Simulate uploading a debt schedule file
    await page.click('[data-testid="upload-debt-schedule"]');
    
    // Mock file upload with realistic bond data
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'debt-schedule.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(`CUSIP,Maturity,Principal,Coupon,Rating
912810TM0,2025-03-15,1000000000,2.75,AAA
912810TN8,2026-08-31,750000000,3.125,AAA
912810TP3,2027-11-15,500000000,2.875,AAA`)
    });
    
    await page.click('[data-testid="process-upload"]');
    await page.waitForResponse('**/api/debt/upload');
    
    // Verify bonds appear in debt schedule
    await expect(page.locator('[data-testid="bond-912810TM0"]')).toBeVisible();
    await expect(page.locator('text=2.75%')).toBeVisible();
    await expect(page.locator('text=$1.0B')).toBeVisible();
    
    console.log('✓ Debt schedule uploaded and processed successfully');
  });

  test('3. Create Cash Forecast - 13-Week Rolling', async ({ page }) => {
    await page.goto('/cash');
    
    // Open forecast creation modal
    await page.click('[data-testid="create-forecast"]');
    
    // Fill forecast parameters
    await page.selectOption('[data-testid="forecast-entity"]', 'US Operations');
    await page.selectOption('[data-testid="forecast-scenario"]', 'Base Case');
    await page.fill('[data-testid="forecast-weeks"]', '13');
    
    // Add forecast line items
    await page.click('[data-testid="add-line-item"]');
    await page.fill('[data-testid="line-item-name"]', 'Operating Cash Flow');
    await page.fill('[data-testid="line-item-amount"]', '25000000');
    await page.selectOption('[data-testid="line-item-frequency"]', 'Weekly');
    
    await page.click('[data-testid="save-forecast"]');
    await page.waitForResponse('**/api/cash/forecast');
    
    // Verify forecast appears in cash summary
    await expect(page.locator('[data-testid="forecast-base-case"]')).toBeVisible();
    await expect(page.locator('text=13 weeks')).toBeVisible();
    await expect(page.locator('text=$25.0M')).toBeVisible();
    
    console.log('✓ 13-week cash forecast created successfully');
  });

  test('4. Propose Hedge (Dry Run) - EUR/USD Forward', async ({ page }) => {
    await page.goto('/fx');
    
    // Open hedge proposal form
    await page.click('[data-testid="propose-hedge"]');
    
    // Configure hedge parameters
    await page.selectOption('[data-testid="currency-pair"]', 'EUR/USD');
    await page.fill('[data-testid="hedge-amount"]', '50000000');
    await page.selectOption('[data-testid="hedge-instrument"]', 'Forward');
    await page.fill('[data-testid="hedge-maturity"]', '2024-06-30');
    
    // Enable dry run mode
    await page.check('[data-testid="dry-run-mode"]');
    
    await page.click('[data-testid="run-dry-run"]');
    await page.waitForResponse('**/api/ai/dry-run');
    
    // Verify dry run results
    await expect(page.locator('[data-testid="dry-run-results"]')).toBeVisible();
    await expect(page.locator('text=Compliance: PASS')).toBeVisible();
    await expect(page.locator('text=VaR Impact')).toBeVisible();
    await expect(page.locator('text=Policy Check: OK')).toBeVisible();
    
    // Save as draft proposal
    await page.click('[data-testid="save-proposal"]');
    await page.waitForResponse('**/api/approvals');
    
    console.log('✓ Hedge dry run completed with compliance validation');
  });

  test('5. Approve Hedge - Multi-Level Workflow', async ({ page }) => {
    await page.goto('/approvals');
    
    // Select pending hedge approval
    await page.click('[data-testid="approval-eur-usd-hedge"]');
    
    // Review hedge details
    await expect(page.locator('[data-testid="hedge-amount"]')).toContainText('€50.0M');
    await expect(page.locator('[data-testid="hedge-maturity"]')).toContainText('2024-06-30');
    
    // Add approval comment
    await page.fill('[data-testid="approval-comment"]', 'Approved - hedge coverage within policy limits and supports Q2 EUR exposure reduction strategy');
    
    // Submit approval (as Treasurer)
    await page.click('[data-testid="approve-button"]');
    await page.waitForResponse('**/api/approvals/*/approve');
    
    // Verify approval status updated
    await expect(page.locator('[data-testid="approval-status"]')).toContainText('Approved');
    await expect(page.locator('[data-testid="approver-name"]')).toContainText('Bob Treasurer');
    
    // Check if requires CFO approval for amount threshold
    const requiresCFO = await page.locator('[data-testid="requires-cfo-approval"]').isVisible();
    if (requiresCFO) {
      await expect(page.locator('[data-testid="next-approver"]')).toContainText('CFO');
    }
    
    console.log('✓ Hedge approval processed through workflow');
  });

  test('6. Schedule 10b5-1 Repurchase Plan', async ({ page }) => {
    await page.goto('/repurchase');
    
    // Open 10b5-1 plan creation
    await page.click('[data-testid="create-10b5-1-plan"]');
    
    // Configure repurchase parameters
    await page.fill('[data-testid="plan-name"]', 'Q1 2024 Share Repurchase');
    await page.fill('[data-testid="total-authorization"]', '500000000');
    await page.fill('[data-testid="daily-limit"]', '2000000');
    await page.fill('[data-testid="plan-start-date"]', '2024-01-15');
    await page.fill('[data-testid="plan-end-date"]', '2024-03-31');
    
    // Set volume constraints
    await page.fill('[data-testid="adtv-limit"]', '20');
    await page.check('[data-testid="blackout-earnings"]');
    
    // Add execution schedule
    await page.click('[data-testid="add-execution-window"]');
    await page.selectOption('[data-testid="execution-days"]', 'Monday,Wednesday,Friday');
    await page.fill('[data-testid="execution-time"]', '10:00-15:30');
    
    await page.click('[data-testid="save-10b5-1-plan"]');
    await page.waitForResponse('**/api/repurchase/10b5-1');
    
    // Verify plan created
    await expect(page.locator('[data-testid="plan-q1-2024"]')).toBeVisible();
    await expect(page.locator('text=$500.0M')).toBeVisible();
    await expect(page.locator('text=20% ADTV')).toBeVisible();
    
    console.log('✓ 10b5-1 repurchase plan scheduled successfully');
  });

  test('7. Generate IG Weekly Recap', async ({ page }) => {
    await page.goto('/recaps');
    
    // Open recap generator
    await page.click('[data-testid="generate-recap"]');
    
    // Select IG (Investment Grade) report type
    await page.selectOption('[data-testid="report-type"]', 'IG');
    await page.fill('[data-testid="week-ending"]', '2024-01-19');
    
    // Configure report sections
    await page.check('[data-testid="include-rates"]');
    await page.check('[data-testid="include-credit"]');
    await page.check('[data-testid="include-issuance"]');
    await page.check('[data-testid="include-outlook"]');
    
    // Set custom theme
    await page.selectOption('[data-testid="recap-theme"]', 'Conservative Outlook');
    
    await page.click('[data-testid="generate-report"]');
    await page.waitForResponse('**/api/recap/generate');
    
    // Verify recap generated
    await expect(page.locator('[data-testid="recap-content"]')).toBeVisible();
    await expect(page.locator('text=Investment Grade Weekly Recap')).toBeVisible();
    await expect(page.locator('text=Week Ending January 19, 2024')).toBeVisible();
    
    // Test export functionality
    await page.click('[data-testid="export-markdown"]');
    await page.waitForResponse('**/api/recap/export');
    
    console.log('✓ IG Weekly Recap generated and exported');
  });

  test('8. Edit Treasury Policy - Hedge Coverage Limits', async ({ page }) => {
    await page.goto('/policies');
    
    // Select hedge coverage policy
    await page.click('[data-testid="policy-hedge-coverage"]');
    
    // Edit policy parameters
    await page.click('[data-testid="edit-policy"]');
    await page.fill('[data-testid="policy-name"]', 'FX Hedge Coverage Policy - Updated');
    
    // Update coverage thresholds
    await page.fill('[data-testid="min-coverage-eur"]', '60');
    await page.fill('[data-testid="min-coverage-gbp"]', '55');
    await page.fill('[data-testid="max-coverage-all"]', '95');
    
    // Set approval requirements
    await page.check('[data-testid="requires-treasurer-approval"]');
    await page.check('[data-testid="requires-cfo-approval-over-100m"]');
    
    // Add policy justification
    await page.fill('[data-testid="policy-justification"]', 'Updating minimum hedge coverage ratios based on increased EUR/GBP volatility and quarterly exposure analysis');
    
    await page.click('[data-testid="save-policy"]');
    await page.waitForResponse('**/api/policies/*');
    
    // Verify policy updated
    await expect(page.locator('[data-testid="policy-status"]')).toContainText('Updated');
    await expect(page.locator('text=60%')).toBeVisible();
    await expect(page.locator('[data-testid="last-modified"]')).toContainText('Bob Treasurer');
    
    console.log('✓ Treasury policy updated with new hedge coverage limits');
  });

  test('9. View Audit Log - Transaction History', async ({ page }) => {
    await page.goto('/audit');
    
    // Apply filters for specific events
    await page.selectOption('[data-testid="filter-action"]', 'trade.execute');
    await page.selectOption('[data-testid="filter-user"]', 'Carol Analyst');
    await page.fill('[data-testid="filter-date-from"]', '2024-01-01');
    await page.fill('[data-testid="filter-date-to"]', '2024-01-31');
    
    await page.click('[data-testid="apply-filters"]');
    await page.waitForResponse('**/api/audit/logs*');
    
    // Verify audit entries displayed
    await expect(page.locator('[data-testid="audit-entry"]')).toHaveCount({ min: 1 });
    await expect(page.locator('text=trade.execute')).toBeVisible();
    await expect(page.locator('text=Carol Analyst')).toBeVisible();
    
    // View detailed audit entry
    await page.click('[data-testid="audit-entry"]:first-child');
    await expect(page.locator('[data-testid="audit-details"]')).toBeVisible();
    await expect(page.locator('[data-testid="transaction-hash"]')).toBeVisible();
    await expect(page.locator('[data-testid="integrity-status"]')).toContainText('VERIFIED');
    
    // Export audit log
    await page.click('[data-testid="export-audit-log"]');
    await page.waitForResponse('**/api/audit/export');
    
    console.log('✓ Audit log filtered and verified with integrity checks');
  });

  test('10. Export Recap - Multi-Format Download', async ({ page }) => {
    await page.goto('/recaps');
    
    // Select existing recap
    await page.click('[data-testid="recap-ig-jan-19"]');
    
    // Test Markdown export
    await page.click('[data-testid="export-markdown"]');
    const markdownDownload = await page.waitForEvent('download');
    expect(markdownDownload.suggestedFilename()).toContain('.md');
    
    // Test HTML export
    await page.click('[data-testid="export-html"]');
    const htmlDownload = await page.waitForEvent('download');
    expect(htmlDownload.suggestedFilename()).toContain('.html');
    
    // Test Email format
    await page.click('[data-testid="export-email"]');
    await expect(page.locator('[data-testid="email-preview"]')).toBeVisible();
    await expect(page.locator('text=Subject: IG Weekly Recap')).toBeVisible();
    
    // Test PDF export (if available)
    const pdfExportButton = page.locator('[data-testid="export-pdf"]');
    if (await pdfExportButton.isVisible()) {
      await pdfExportButton.click();
      const pdfDownload = await page.waitForEvent('download');
      expect(pdfDownload.suggestedFilename()).toContain('.pdf');
    }
    
    // Verify export metadata
    await expect(page.locator('[data-testid="export-timestamp"]')).toBeVisible();
    await expect(page.locator('[data-testid="export-user"]')).toContainText('Treasury Team');
    
    console.log('✓ Recap exported in multiple formats successfully');
  });
});

test.describe('Integration Tests', () => {
  test('End-to-End Treasury Workflow', async ({ page }) => {
    // Complete workflow: Cash forecast → FX exposure → Hedge proposal → Approval → Execution
    await page.goto('/');
    
    // 1. Create cash forecast showing EUR exposure
    await page.goto('/cash');
    await page.click('[data-testid="create-forecast"]');
    await page.fill('[data-testid="eur-inflow"]', '75000000');
    await page.click('[data-testid="save-forecast"]');
    
    // 2. Navigate to FX and identify exposure
    await page.goto('/fx');
    await expect(page.locator('[data-testid="eur-exposure"]')).toContainText('€75.0M');
    
    // 3. Propose hedge
    await page.click('[data-testid="propose-hedge"]');
    await page.selectOption('[data-testid="currency-pair"]', 'EUR/USD');
    await page.fill('[data-testid="hedge-amount"]', '56250000'); // 75% coverage
    await page.click('[data-testid="save-proposal"]');
    
    // 4. Approve hedge
    await page.goto('/approvals');
    await page.click('[data-testid="latest-proposal"]');
    await page.click('[data-testid="approve-button"]');
    
    // 5. Verify compliance dashboard shows updated hedge ratio
    await page.goto('/policies');
    await expect(page.locator('[data-testid="eur-hedge-coverage"]')).toContainText('75%');
    await expect(page.locator('[data-testid="compliance-status"]')).toContainText('COMPLIANT');
    
    console.log('✓ End-to-end treasury workflow completed successfully');
  });
});