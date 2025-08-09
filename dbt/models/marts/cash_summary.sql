{{ config(materialized='table') }}

WITH weekly_cash AS (
    SELECT 
        DATE_TRUNC('week', position_date) as week_start,
        SUM(available_balance) as total_available,
        SUM(restricted_balance) as total_restricted, 
        SUM(total_balance) as total_cash,
        COUNT(DISTINCT account_id) as account_count,
        COUNT(*) as position_count,
        
        -- Calculate week-over-week change
        LAG(SUM(total_balance)) OVER (ORDER BY DATE_TRUNC('week', position_date)) as prev_week_cash,
        
        -- Data quality metrics
        SUM(CASE WHEN data_quality_flag = 'OK' THEN 1 ELSE 0 END) / COUNT(*) * 100 as data_quality_score
        
    FROM {{ ref('stg_cash_positions') }}
    WHERE position_date >= CURRENT_DATE - INTERVAL '13 weeks'
    GROUP BY DATE_TRUNC('week', position_date)
),

enriched_weekly AS (
    SELECT 
        *,
        total_cash - COALESCE(prev_week_cash, total_cash) as week_over_week_change,
        CASE 
            WHEN prev_week_cash IS NOT NULL 
            THEN (total_cash - prev_week_cash) / prev_week_cash * 100
            ELSE 0
        END as week_over_week_change_pct,
        
        -- Rolling averages
        AVG(total_cash) OVER (
            ORDER BY week_start 
            ROWS BETWEEN 3 PRECEDING AND CURRENT ROW
        ) as four_week_avg,
        
        -- Volatility calculation
        STDDEV(total_cash) OVER (
            ORDER BY week_start 
            ROWS BETWEEN 3 PRECEDING AND CURRENT ROW
        ) as four_week_volatility
        
    FROM weekly_cash
)

SELECT 
    week_start,
    total_available,
    total_restricted,
    total_cash,
    account_count,
    position_count,
    week_over_week_change,
    week_over_week_change_pct,
    four_week_avg,
    four_week_volatility,
    data_quality_score,
    
    -- Business intelligence flags
    CASE 
        WHEN ABS(week_over_week_change_pct) > 20 THEN 'HIGH_VOLATILITY'
        WHEN ABS(week_over_week_change_pct) > 10 THEN 'MEDIUM_VOLATILITY'
        ELSE 'STABLE'
    END as volatility_flag,
    
    CASE 
        WHEN total_cash > four_week_avg * 1.1 THEN 'ABOVE_TREND'
        WHEN total_cash < four_week_avg * 0.9 THEN 'BELOW_TREND'
        ELSE 'ON_TREND'
    END as trend_flag,
    
    -- Data lineage
    'marts.cash_summary' as model_name,
    CURRENT_TIMESTAMP as calculated_at,
    '{{ invocation_id }}' as dbt_run_id
    
FROM enriched_weekly
ORDER BY week_start DESC