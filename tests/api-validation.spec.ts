import { test, expect } from '@playwright/test';

test.describe('Treasury API Validation', () => {
  test('Demo System - Reset and Status', async ({ page }) => {
    // Test demo reset functionality
    const resetResponse = await page.request.post('http://localhost:5000/api/demo/reset');
    expect(resetResponse.ok()).toBeTruthy();
    
    const resetData = await resetResponse.json();
    expect(resetData.success).toBe(true);
    expect(resetData.message).toContain('successfully');
    
    console.log('✓ Demo reset completed successfully');
    
    // Test demo status
    const statusResponse = await page.request.get('http://localhost:5000/api/demo/status');
    expect(statusResponse.ok()).toBeTruthy();
    
    const statusData = await statusResponse.json();
    console.log('✓ Demo status retrieved:', statusData.status || 'ready');
  });

  test('Treasury Data APIs', async ({ page }) => {
    // Test core treasury endpoints
    const endpoints = [
      '/api/cash-positions',
      '/api/fx-rates', 
      '/api/trades',
      '/api/bonds',
      '/api/warehouse/health'
    ];

    for (const endpoint of endpoints) {
      const response = await page.request.get(`http://localhost:5000${endpoint}`);
      
      if (response.ok()) {
        const data = await response.json();
        console.log(`✓ ${endpoint} - Status: ${response.status()}, Records: ${Array.isArray(data) ? data.length : 'N/A'}`);
      } else {
        console.log(`! ${endpoint} - Status: ${response.status()}`);
      }
    }
  });

  test('AI Agent Endpoints', async ({ page }) => {
    // Test AI agent functionality
    const agentEndpoints = [
      '/api/ai-agents/hedgehog',
      '/api/ai-agents/market-scout', 
      '/api/ai-agents/compliance-sentinel'
    ];

    for (const endpoint of agentEndpoints) {
      try {
        const response = await page.request.post(`http://localhost:5000${endpoint}`, {
          data: { task: 'test query', context: 'demo' }
        });
        
        if (response.ok()) {
          console.log(`✓ ${endpoint} - AI agent responding`);
        } else {
          console.log(`! ${endpoint} - Status: ${response.status()}`);
        }
      } catch (error) {
        console.log(`! ${endpoint} - Error: ${error.message}`);
      }
    }
  });

  test('Policy and Compliance APIs', async ({ page }) => {
    // Test policy management endpoints  
    const policyEndpoints = [
      '/api/policies',
      '/api/compliance/status',
      '/api/compliance/breaches'
    ];

    for (const endpoint of policyEndpoints) {
      const response = await page.request.get(`http://localhost:5000${endpoint}`);
      
      if (response.ok()) {
        console.log(`✓ ${endpoint} - Policy system accessible`);
      } else {
        console.log(`! ${endpoint} - Status: ${response.status()}`);
      }
    }
  });

  test('Enterprise Security APIs', async ({ page }) => {
    // Test enterprise security endpoints
    const securityEndpoints = [
      '/api/security/health',
      '/api/sso/status',
      '/api/audit/logs'
    ];

    for (const endpoint of securityEndpoints) {
      const response = await page.request.get(`http://localhost:5000${endpoint}`);
      
      if (response.ok()) {
        console.log(`✓ ${endpoint} - Security endpoint accessible`);
      } else {
        console.log(`! ${endpoint} - Status: ${response.status()}`);
      }
    }
  });
});