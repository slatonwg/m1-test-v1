{{ config(materialized='view') }}

WITH source AS (
    SELECT * FROM {{ source('raw', 'cash_positions') }}
),

data_quality_checks AS (
    SELECT 
        *,
        CASE 
            WHEN available_balance + restricted_balance != total_balance 
            THEN 'BALANCE_MISMATCH'
            WHEN available_balance < 0 OR restricted_balance < 0 OR total_balance < 0
            THEN 'NEGATIVE_BALANCE'
            WHEN total_balance > 50000000000  -- 50B threshold
            THEN 'UNUSUALLY_HIGH_BALANCE'
            ELSE 'OK'
        END as data_quality_flag,
        
        -- Calculate business days since last update
        EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - updated_at)) / 86400 as days_since_update
        
    FROM source
    WHERE position_date >= '2023-01-01'  -- Historical cutoff
)

SELECT 
    id,
    account_id,
    position_date,
    available_balance,
    restricted_balance,
    total_balance,
    valuation_method,
    data_quality_flag,
    days_since_update,
    
    -- Lineage fields
    source_system,
    ingest_time,
    transform_version,
    policy_tag,
    created_at,
    updated_at,
    
    -- Add business context
    CASE 
        WHEN total_balance > 1000000000 THEN 'Large'
        WHEN total_balance > 100000000 THEN 'Medium'
        ELSE 'Small'
    END as position_size_category
    
FROM data_quality_checks
WHERE data_quality_flag != 'BALANCE_MISMATCH'  -- Filter out data quality issues