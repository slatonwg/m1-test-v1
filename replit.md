# replit.md

## Overview
m1 is an AI-powered corporate finance OS designed for enterprise treasury teams. It unifies treasury management, FX & rates, debt markets, share repurchase programs, investor relations, risk controls, and workflow automation into a single platform. The vision is to provide a production-grade, Bloomberg Terminal-like interface for treasurers, CFOs, and cash managers at large public companies. Key capabilities include comprehensive treasury data warehousing, a policy manager and compliance engine, an AI agent layer for insights and automation, and robust enterprise controls.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Next.js 15.1.3 with App Router, server components, and edge runtime.
- **Performance**: Route segment caching, fine-grained revalidation.
- **UI Components**: shadcn/ui component library with Radix UI primitives.
- **Styling**: Tailwind CSS with CSS variables and dark mode support.
- **Charts**: Recharts for financial data visualization.
- **State Management**: TanStack React Query v5 for server state.
- **Error Handling**: Global error boundary with fallback UIs.
- **Loading States**: Suspense boundaries with skeleton animations.
- **Command Interface**: Command palette (⌘K) for treasury-specific actions.
- **Feature Flags**: Environment-driven feature toggles.

### Backend Architecture
- **Server**: Express.js with TypeScript (API routes via Next.js proxy).
- **API Design**: RESTful endpoints organized by functional modules.
- **Data Validation**: TypeScript interfaces with runtime validation.
- **Edge Runtime**: Optimized for read-only financial data routes.

### Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM.
- **Schema Management**: Drizzle Kit for migrations.
- **Connection**: Neon serverless PostgreSQL for cloud deployment.
- **In-Memory Storage**: Mock storage for prototyping.

### Authentication and Authorization
- **Session Management**: Express session with PostgreSQL session store.
- **User Model**: Basic username/password authentication schema.
- **Security**: Password hashing and session-based authentication.
- **Role-Based Access Control (RBAC)**: Casbin integration with roles (Admin, Treasurer, Analyst, Viewer) and granular permissions.
- **Approval Workflow Engine**: Multi-step approval flows with configurable rules.
- **Audit Logging**: Cryptographically signed, append-only audit trail.

### Application Structure
- **App Router Pages**: Server-rendered pages with edge runtime optimization (/cash, /fx, /debt, etc.).
- **Layout System**: Consistent sidebar navigation with responsive design.
- **AI Copilot**: Feature-flagged drawer interface for AI assistance.
- **Feature Flags**: Runtime-configurable features for specific modules.
- **Error Boundaries**: Page-level and global error handling.
- **Loading States**: Comprehensive skeleton UIs and Suspense fallbacks.

### Key Design Patterns
- **Component Composition**: Reusable UI components.
- **Hook Patterns**: Custom hooks for data fetching and business logic.
- **Error Boundaries**: Centralized error handling.
- **Responsive Design**: Mobile-first approach.

### Feature Specifications
- **Treasury Data Warehouse**: 13 fully-normalized entities with lineage tracking (Accounts, CashPositions, FXRates etc.). DuckDB local warehouse with schemas (raw, staging, marts). DBT-style analytics for business intelligence marts (cash_summary, fx_risk_summary). Includes realistic financial datasets.
- **Policy Manager & Compliance Engine**: Enforceable policy objects with versioning and approval workflows for hedge coverage, counterparty limits, etc. Real-time compliance sentinel for breach detection and warnings. Multi-level approval requirements.
- **AI Agent Layer**: AI-powered task analysis (Hedgehog Orchestrator), market analysis (Market Scout), enhanced policy validation (Compliance Sentinel AI), scenario analysis (Dry Run Engine), and document search (Document Vault RAG). Includes a Weekly Recap Generator. All AI outputs use Zod schema validation and include citations.
- **Enterprise Security**: WorkOS integration for SSO (SAML, OIDC). SCIM 2.0 provisioning. Multi-tenant architecture. Rate limiting. Helmet.js for security headers. JWT token management. OpenTelemetry tracing and Winston structured logging for observability.

## External Dependencies

### Database & ORM
- **PostgreSQL**: Primary database via Neon serverless.
- **Drizzle ORM**: Type-safe database queries and schema management.
- **DuckDB**: Production-grade local data warehouse.

### UI & Styling
- **Radix UI**: Accessible component primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **Lucide Icons**: Consistent icon library.
- **Inter Font**: Primary typography.

### Data Visualization
- **Recharts**: React-native chart library for financial data.

### Development Tools
- **Next.js**: Production-grade React framework.
- **TypeScript**: Strict type safety.
- **TanStack Query**: Advanced server state management.
- **Playwright**: End-to-end testing suite.

### Enterprise & Security Integrations
- **WorkOS**: For Single Sign-On (SSO) and SCIM provisioning.
- **Casbin**: For Role-Based Access Control (RBAC).
- **OpenTelemetry**: For distributed tracing.
- **Winston**: For structured logging.

### Third-Party Integrations (Mocked)
- Market Data Feeds (Bloomberg-style)
- Bank APIs
- ERP Systems
- Risk Systems