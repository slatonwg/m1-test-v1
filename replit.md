# replit.md

## Overview

m1 is an AI-powered corporate finance OS designed for enterprise treasury teams. The application unifies treasury management, FX & rates, debt markets, share repurchase programs, investor relations, risk controls, and workflow automation into a single platform. Built as a production-grade Bloomberg Terminal-like interface for treasurers, CFOs, and cash managers at large public companies.

## Recent Changes (2025-08-09)

**Comprehensive Treasury-Aligned Application Build**:
- Enhanced Cash Management with bank tree (available vs restricted balances), 13-week forecast variance, liquidity ladder, and automated sweeps tracking
- Comprehensive FX & Rates with exposures by currency/tenor, hedge coverage vs policy targets, scenario analysis (+/-100bp, +/-5% FX), forward curves, and "Propose Hedge" functionality with dry-run capabilities
- Advanced Debt Capital Markets with maturity wall visualization, covenant monitoring & compliance tracking, revolver utilization analysis, and interest expense forecasts (base/up/down cases)
- Complete Share Repurchase (10b5-1) module with execution tracking, safe harbor compliance checks, plan inputs management, and real-time alerts
- Research & Analysis platform with new issue tracker, spreads heatmap by sector/maturity, fund flows analysis, and "Generate IG Weekly" report functionality
- Production-grade Next.js 15.1.3 App Router with server components, comprehensive error boundaries, and Suspense loading states
- Treasury-specific command palette (⌘K) with actions: Record Hedge, Upload Debt Schedule, Generate IG Weekly, Open Policy Manager, Open Audit Log
- Feature flag system for controlled rollouts of Workflows, Repurchase, and Research modules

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