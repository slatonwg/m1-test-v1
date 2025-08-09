# replit.md

## Overview

m1 is an AI-powered corporate finance OS designed for enterprise treasury teams. The application unifies treasury management, FX & rates, debt markets, share repurchase programs, investor relations, risk controls, and workflow automation into a single platform. Built as a production-grade Bloomberg Terminal-like interface for treasurers, CFOs, and cash managers at large public companies.

## Recent Changes (2025-08-09)

**Production-Grade Treasury Data Warehouse & Lineage System**:
- **Comprehensive Entity Model**: 13 fully-normalized entities with complete lineage tracking - Accounts, CashPositions, CashForecasts, FXRates, FXForwardPoints, Trades, Bonds, Counterparties, CreditFacilities, TreasuryPolicies, BusinessCalendars, InterestRateCurves, CovenantCompliance
- **Advanced Lineage Tracking**: Every table includes source_system, ingest_time, transform_version, policy_tag for complete data governance and auditability across all treasury operations
- **DuckDB Data Warehouse**: Production-grade local warehouse with schemas (raw, staging, marts), proper connection pooling, and BigInt JSON serialization for large financial amounts
- **DBT-Style Analytics**: Complete staging transformations and business intelligence mart views (cash_summary, fx_risk_summary, maturity_wall) with real-time calculated metrics
- **Realistic Financial Data Sets**: 
  - 13-week rolling cash forecasts with realistic seasonal patterns across 4 entities x 3 scenarios (156 forecast records)
  - Complete interest rate curves (USD-SOFR, EUR-EURIBOR, GBP-SONIA) across 8 tenors with current market rates
  - FX forward points with bid/ask spreads and implied yields across 4 major currency pairs x 4 tenors
  - Enhanced bond universe with authentic CUSIP/ISIN identifiers, ratings, and pricing for 8 corporate bonds
  - Major bank counterparties with real LEI codes, SWIFT BICs, credit ratings, and exposure limits
  - Credit facilities including revolvers, term loans, commercial paper with proper margin calculations
- **Treasury Utility Library**: Complete financial math utilities including currency conversions, day count conventions (ACT/360, 30/360, ACT/ACT), business day calendars (NYSE, TARGET2, London), present value calculations, and forward rate calculations
- **Business Calendar Integration**: Complete 2025 holiday calendars for NYSE, TARGET2, and London markets with proper business day adjustment logic
- **Data Quality & Monitoring**: Real-time validation framework with balance reconciliation, completeness checks, and covenant compliance monitoring with automated reporting
- **Comprehensive API Layer**: 13+ warehouse endpoints for lineage tracking, data quality monitoring, and business intelligence mart access with proper error handling

**Policy Manager & Compliance Engine**:
- **Enforceable Policy Objects**: Complete policy management system with versioning, effective dates, and approval workflows for hedge coverage, counterparty limits, repurchase limits, blackout calendars, and approval thresholds
- **Policy Schema & Types**: Comprehensive TypeScript schemas for 7 policy types with flexible constraint objects and metadata tracking (PolicyType, PolicyStatus, ComplianceStatus, ApprovalLevel enums)
- **Real-Time Compliance Sentinel**: Context-aware compliance engine that runs on page loads and user actions, returning JSON with breaches, warnings, and required approvals
- **Breach Detection & Monitoring**: Production-grade violation detection for hedge coverage minimums (50% requirement), counterparty exposure limits ($500M threshold), and repurchase ADTV caps (20% of trading volume)
- **Policy Violation Scenarios**: Realistic demo breaches including EUR/USD hedge coverage at 35% (HIGH severity), JPMorgan exposure at 115.5% of limit (CRITICAL), and repurchase volume at 130% of ADTV (HIGH)
- **Warning & Risk Management**: Early warning system for approaching limits (85% counterparty utilization), expiring policies (52 days to renewal), and missing hedges ($25M GBP exposure)
- **Approval Workflow Engine**: Multi-level approval requirements for large FX trades ($125M requiring CFO), bond investments ($75M requiring Treasurer), and program modifications (requiring Board approval)
- **Policy Manager UI**: Complete frontend dashboard with policy registry, breach monitoring, warning alerts, and approval queue with severity badges and recommended actions
- **Compliance Hooks & Integration**: React hooks for real-time compliance monitoring with 30-second refresh intervals and status indicators across all treasury modules
- **Navigation Integration**: Compliance status indicators in sidebar navigation show red/yellow dots for FX, Repurchase, and Policy Manager pages with active breaches or warnings
- **Context-Aware Monitoring**: Compliance Sentinel detects different violation types based on page context (fx=hedge coverage, repurchase=ADTV limits, counterparty=exposure limits)
- **Production-Ready Implementation**: Complete API endpoints, TypeScript types, error handling, and real-time monitoring with automatic refresh cycles for enterprise treasury operations

**AI Agent Layer & Weekly Recap Generator**:
- **Hedgehog Orchestrator**: AI-powered task analysis and recommendation engine with context-aware treasury insights, risk assessment, and approval workflow integration
- **Market Scout**: Real-time market analysis covering rates, credit, FX, equity, and macro with key movers, themes, and outlook generation
- **Compliance Sentinel AI**: Enhanced policy validation with dry-run capabilities, document references, and risk metrics calculation for treasury actions
- **Dry Run Engine**: Scenario analysis for hedge proposals, repurchase plans, and policy modifications with compliance checking and outcome estimation
- **Document Vault RAG**: Vector-based document search over policies, procedures, and agreements with relevance scoring and version tracking
- **Weekly Recap Generator**: One-click IG & LevFin market reports with house style templates, custom themes, and multi-format export (Markdown/HTML/PDF/Email)
- **Validated JSON Responses**: All AI agent outputs use Zod schema validation ensuring structured, auditable responses
- **Citation System**: Complete document references with policy versions, sections, and relevant text excerpts for auditability
- **AI Agent UI**: Interactive dashboard for testing all AI agents with real-time results display and export capabilities

**Enterprise Controls & RBAC System**:
- **Role-Based Access Control (RBAC)**: Complete Casbin integration with 4 roles (Admin, Treasurer, Analyst, Viewer) and granular permissions (view-cash, approve-hedge, execute-repurchase, edit-policy, etc.)
- **Permission Matrix**: Comprehensive role-permission mappings with real-time permission checking for treasury operations
- **Approval Workflow Engine**: Multi-step approval flows with configurable rules based on amount thresholds, currency, and transaction types
- **Approval Flow Components**: Interactive approval cards with step tracking, comments, and role-based action buttons
- **Append-Only Audit Logging**: Cryptographically signed audit trail with hash chaining for tamper detection and integrity verification
- **Audit Log UI**: Advanced filtering, search, and verification interface with real-time success/failure tracking
- **User Management**: Complete user administration with role assignment, permission viewing, and activity monitoring
- **Enterprise API Layer**: 15+ endpoints for RBAC management, approval processing, and audit log access with proper authentication
- **Demo Data Seeding**: Realistic enterprise scenarios with users, approval flows, and audit trails for testing

**Enterprise Security & SSO**:
- **Single Sign-On (SSO)**: WorkOS integration supporting SAML and OIDC protocols with enterprise identity providers
- **SCIM 2.0 Provisioning**: Complete user lifecycle management with automated provisioning, updates, and deactivation
- **Tenant Isolation**: Multi-tenant architecture with database-level isolation and tenant-aware middleware
- **Rate Limiting**: Configurable rate limits per endpoint type (auth: 5/15min, API: 1000/15min, sensitive: 10/1min)
- **Security Headers**: Helmet.js integration with CSP, HSTS, and comprehensive security headers
- **JWT Token Management**: Secure token generation, validation, and refresh with proper expiration handling
- **OpenTelemetry Tracing**: Distributed tracing across all authentication and business operations with performance monitoring
- **Structured Logging**: Winston-based logging with request correlation, security events, and audit trails
- **Request Context**: CLS-based request tracking with tenant isolation and user attribution
- **Enterprise Security Dashboard**: Real-time monitoring of SSO status, SCIM operations, and security metrics

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Next.js 15.1.3 with App Router, server components, and edge runtime
- **Performance**: Route segment caching, fine-grained revalidation, and production optimizations
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables and dark mode support
- **Charts**: Recharts for financial data visualization
- **State Management**: TanStack React Query v5 for server state with devtools
- **Error Handling**: Global error boundary with comprehensive fallback UIs
- **Loading States**: Suspense boundaries with skeleton loading animations
- **Command Interface**: Command palette (⌘K) with treasury-specific actions
- **Feature Flags**: Environment-driven feature toggles for controlled rollouts

### Backend Architecture  
- **Server**: Express.js with TypeScript (API routes through Next.js proxy)
- **API Design**: RESTful endpoints organized by functional modules
- **Data Validation**: TypeScript interfaces with runtime validation
- **Edge Runtime**: Optimized for read-only financial data routes

### Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations and schema updates
- **Connection**: Neon serverless PostgreSQL for cloud deployment
- **In-Memory Storage**: Mock storage implementation for prototype data

### Authentication and Authorization
- **Session Management**: Express session with PostgreSQL session store
- **User Model**: Basic username/password authentication schema
- **Security**: Password hashing and session-based authentication

### Application Structure
- **App Router Pages**: Server-rendered pages with edge runtime optimization (/cash, /fx, /debt, etc.)
- **Layout System**: Consistent sidebar navigation with responsive design and mobile sheets
- **AI Copilot**: Feature-flagged drawer interface for AI-powered treasury assistance
- **Command Palette**: Global ⌘K interface with corporate finance actions and navigation
- **Feature Flags**: Runtime-configurable features for Workflows, Repurchase, and Research modules
- **Error Boundaries**: Page-level and global error handling with recovery options
- **Loading States**: Comprehensive skeleton UIs and Suspense fallbacks
- **SEO Optimization**: Metadata, Open Graph tags, and production security headers

### Key Design Patterns
- **Component Composition**: Reusable UI components with consistent props interface
- **Hook Patterns**: Custom hooks for data fetching and business logic
- **Error Boundaries**: Centralized error handling with user-friendly messages
- **Responsive Design**: Mobile-first approach with breakpoint-based layouts

## External Dependencies

### Database & ORM
- **PostgreSQL**: Primary database via Neon serverless
- **Drizzle ORM**: Type-safe database queries and schema management
- **Connection Pooling**: Built-in connection management for serverless deployment

### UI & Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: Consistent icon library for UI elements
- **Inter Font**: Primary typography via Google Fonts

### Data Visualization
- **Recharts**: React-native chart library for financial data visualization
- **Chart Types**: Line charts, bar charts, and area charts for different metrics

### Development Tools
- **Next.js**: Production-grade React framework with App Router and edge runtime
- **TypeScript**: Strict type safety across monorepo packages
- **TanStack Query**: Advanced server state management with devtools
- **Tailwind CSS**: Utility-first styling with design system variables

### Runtime Environment
- **Next.js Runtime**: Edge runtime for read-only routes, Node.js for API routes
- **Monorepo Packages**: Shared schemas and utilities across applications
- **Feature Flags**: Environment-driven configuration for controlled feature rollouts
- **Production Optimizations**: Security headers, compression, and asset optimization

### Third-Party Integrations (Mocked)
- **Market Data Feeds**: Simulated Bloomberg-style data connections
- **Bank APIs**: Mock bank account and transaction integrations  
- **ERP Systems**: Placeholder connectors for enterprise resource planning
- **Risk Systems**: Simulated risk management and compliance integrations