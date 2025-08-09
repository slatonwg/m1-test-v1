{{ config(materialized='view') }}

WITH cash_positions AS (
    SELECT * FROM {{ ref('stg_cash_positions') }}
    WHERE position_date = (SELECT MAX(position_date) FROM {{ ref('stg_cash_positions') }})
),

accounts AS (
    SELECT * FROM {{ source('raw', 'accounts') }}
    WHERE is_active = true
),

trades AS (
    SELECT * FROM {{ source('raw', 'trades') }}
    WHERE status = 'Active'
),

fx_exposures AS (
    SELECT 
        cp.account_id,
        a.currency,
        a.entity,
        a.region,
        a.account_type,
        cp.total_balance as gross_exposure,
        
        -- Calculate hedge coverage
        COALESCE(
            SUM(CASE 
                WHEN a.currency = SUBSTR(t.currency_pair, 1, 3) 
                OR a.currency = SUBSTR(t.currency_pair, 5, 3)
                THEN t.notional 
                ELSE 0 
            END), 0
        ) as hedged_amount,
        
        -- Calculate hedge ratio
        CASE 
            WHEN cp.total_balance != 0 THEN
                COALESCE(
                    SUM(CASE 
                        WHEN a.currency = SUBSTR(t.currency_pair, 1, 3) 
                        OR a.currency = SUBSTR(t.currency_pair, 5, 3)
                        THEN t.notional 
                        ELSE 0 
                    END), 0
                ) / cp.total_balance * 100
            ELSE 0
        END as hedge_coverage_pct
        
    FROM cash_positions cp
    LEFT JOIN accounts a ON cp.account_id = a.id
    LEFT JOIN trades t ON (
        a.currency IN (SUBSTR(t.currency_pair, 1, 3), SUBSTR(t.currency_pair, 5, 3))
        AND ABS(EXTRACT(EPOCH FROM (t.maturity_date - CURRENT_DATE)) / 86400) <= 365  -- Within 1 year
    )
    GROUP BY cp.account_id, a.currency, a.entity, a.region, a.account_type, cp.total_balance
)

SELECT 
    *,
    
    -- Policy compliance flags
    CASE 
        WHEN currency != 'USD' AND hedge_coverage_pct < {{ var('hedge_coverage_threshold') }}
        THEN 'UNDER_HEDGED'
        WHEN currency != 'USD' AND hedge_coverage_pct > 95
        THEN 'OVER_HEDGED'
        ELSE 'COMPLIANT'
    END as hedge_policy_status,
    
    -- Risk categorization
    CASE 
        WHEN currency = 'USD' THEN 'BASE_CURRENCY'
        WHEN gross_exposure > 500000000 THEN 'HIGH_RISK'
        WHEN gross_exposure > 100000000 THEN 'MEDIUM_RISK'
        ELSE 'LOW_RISK'
    END as risk_category
    
FROM fx_exposures