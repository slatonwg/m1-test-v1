{{ config(materialized='table') }}

WITH current_exposures AS (
    SELECT * FROM {{ ref('stg_fx_exposures') }}
    WHERE currency != 'USD'  -- Exclude base currency
),

fx_rates AS (
    SELECT 
        currency_pair,
        spot_rate,
        volatility,
        rate_date
    FROM {{ source('raw', 'fx_rates') }}
    WHERE rate_date = (SELECT MAX(rate_date) FROM {{ source('raw', 'fx_rates') }})
),

risk_calculations AS (
    SELECT 
        ce.currency,
        ce.region,
        SUM(ce.gross_exposure) as total_exposure,
        AVG(ce.hedge_coverage_pct) as avg_coverage,
        COUNT(DISTINCT ce.entity) as entity_count,
        COUNT(DISTINCT ce.account_id) as account_count,
        
        -- Get current FX rate and volatility
        MAX(CASE 
            WHEN ce.currency = SUBSTR(fr.currency_pair, 1, 3) THEN fr.spot_rate
            WHEN ce.currency = SUBSTR(fr.currency_pair, 5, 3) THEN 1/fr.spot_rate
            ELSE 1.0
        END) as fx_rate_to_usd,
        
        MAX(CASE 
            WHEN ce.currency IN (SUBSTR(fr.currency_pair, 1, 3), SUBSTR(fr.currency_pair, 5, 3)) 
            THEN fr.volatility
            ELSE 0.10  -- Default volatility
        END) as fx_volatility,
        
        -- Policy compliance
        SUM(CASE WHEN ce.hedge_policy_status = 'COMPLIANT' THEN 1 ELSE 0 END) / COUNT(*) * 100 as compliance_rate,
        
        -- Risk metrics
        SUM(CASE WHEN ce.risk_category = 'HIGH_RISK' THEN ce.gross_exposure ELSE 0 END) as high_risk_exposure,
        SUM(CASE WHEN ce.risk_category = 'MEDIUM_RISK' THEN ce.gross_exposure ELSE 0 END) as medium_risk_exposure
        
    FROM current_exposures ce
    LEFT JOIN fx_rates fr ON (
        ce.currency IN (SUBSTR(fr.currency_pair, 1, 3), SUBSTR(fr.currency_pair, 5, 3))
    )
    GROUP BY ce.currency, ce.region
),

var_calculations AS (
    SELECT 
        *,
        -- USD equivalent exposure
        total_exposure * fx_rate_to_usd as usd_equivalent_exposure,
        
        -- 1-day 95% VaR calculation (simplified)
        total_exposure * fx_rate_to_usd * fx_volatility * 1.65 as daily_var_95,
        
        -- Potential impact from +/- 5% FX move
        total_exposure * fx_rate_to_usd * 0.05 as fx_5pct_impact,
        
        -- Hedged vs unhedged exposure
        total_exposure * (avg_coverage / 100) as hedged_exposure,
        total_exposure * (1 - avg_coverage / 100) as unhedged_exposure
        
    FROM risk_calculations
)

SELECT 
    currency,
    region,
    total_exposure,
    usd_equivalent_exposure,
    avg_coverage,
    entity_count,
    account_count,
    compliance_rate,
    high_risk_exposure,
    medium_risk_exposure,
    hedged_exposure,
    unhedged_exposure,
    daily_var_95,
    fx_5pct_impact,
    fx_volatility,
    
    -- Risk ratings
    CASE 
        WHEN compliance_rate < 80 THEN 'HIGH'
        WHEN compliance_rate < 90 THEN 'MEDIUM'
        ELSE 'LOW'
    END as policy_risk_rating,
    
    CASE 
        WHEN daily_var_95 > 50000000 THEN 'HIGH'  -- $50M threshold
        WHEN daily_var_95 > 10000000 THEN 'MEDIUM'  -- $10M threshold
        ELSE 'LOW'
    END as market_risk_rating,
    
    -- Business recommendations
    CASE 
        WHEN avg_coverage < {{ var('hedge_coverage_threshold') }} THEN 'INCREASE_HEDGING'
        WHEN avg_coverage > 95 THEN 'REDUCE_HEDGING'
        ELSE 'MAINTAIN_STRATEGY'
    END as recommendation,
    
    -- Data lineage
    'marts.fx_risk_summary' as model_name,
    CURRENT_TIMESTAMP as calculated_at,
    '{{ invocation_id }}' as dbt_run_id
    
FROM var_calculations
ORDER BY usd_equivalent_exposure DESC