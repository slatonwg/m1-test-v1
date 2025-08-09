# replit.md

## Overview

m1 is an AI-powered corporate finance OS designed for enterprise treasury teams. The application unifies treasury management, FX & rates, debt markets, share repurchase programs, investor relations, risk controls, and workflow automation into a single platform. Built as a clickable prototype to demonstrate core functionality for treasurers, CFOs, and cash managers at large public companies.

## Recent Changes (2025-08-09)

**Monorepo-lite Architecture Implementation**:
- Refactored to monorepo structure with `apps/web` (Next.js App Router) and shared packages
- Created `packages/schemas` with Zod models for all domain objects
- Created `packages/utils` with formatters, currency utilities, and date helpers
- Replaced all `any` types with Zod-inferred types for complete type safety
- Implemented Next.js API routes with proper request/response validation
- All API handlers validate inputs/outputs against Zod schemas and return 400 on invalid payloads

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Charts**: Recharts for financial data visualization
- **State Management**: React Query for server state and local React state for UI state
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Server**: Express.js with TypeScript
- **API Design**: RESTful endpoints organized by functional modules
- **Data Validation**: Zod schemas for request/response validation
- **Development**: Hot module replacement via Vite in development mode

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
- **Modular Pages**: Separate page components for each financial module (Cash, FX, Debt, etc.)
- **Layout System**: Consistent header/sidebar layout with responsive design
- **AI Copilot**: Persistent drawer interface for AI-powered assistance
- **Data Mocking**: Local mock data for demonstration purposes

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
- **Vite**: Fast build tool with HMR for development
- **TypeScript**: Type safety across client and server
- **ESBuild**: Fast bundling for production builds

### Runtime Environment
- **Node.js**: Server runtime with ES modules support
- **Express Middleware**: JSON parsing, CORS, and session management
- **Development**: Replit-specific plugins for cloud development environment

### Third-Party Integrations (Mocked)
- **Market Data Feeds**: Simulated Bloomberg-style data connections
- **Bank APIs**: Mock bank account and transaction integrations  
- **ERP Systems**: Placeholder connectors for enterprise resource planning
- **Risk Systems**: Simulated risk management and compliance integrations