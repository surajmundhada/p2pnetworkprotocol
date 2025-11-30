# P2P Network Simulator - Cyberpunk Dashboard

## Overview

A real-time peer-to-peer network simulator with a cyberpunk-themed interface that demonstrates dual-protocol communication (UDP for chat, TCP for file transfers) with AES-256-GCM encryption. The application visualizes network metrics through live charts and provides an immersive terminal-style chat interface with glassmorphism design elements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Styling**
- React 18 with TypeScript using Vite as the build tool
- Tailwind CSS for utility-first styling with custom cyberpunk theme variables
- Shadcn UI component library (New York variant) for consistent, accessible UI components
- Wouter for lightweight client-side routing

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management and caching
- Socket.IO client for real-time bidirectional communication
- Custom `useSocket` hook centralizes WebSocket event handling and state management
- Local component state using React hooks for UI interactions

**Design System**
- Cyberpunk aesthetic with deep purple-violet gradient background (#0f0c29 to #302b63)
- Glassmorphism cards with semi-transparent backgrounds and backdrop blur effects
- Neon green (#00ff41) for terminal text and primary actions
- Cyan (#00d4ff) for UDP latency metrics
- Red (#ff0055) for TCP throughput metrics
- Monospace fonts (Fira Code, JetBrains Mono) for terminal/hacker aesthetic
- HSL-based color system with CSS variables for theme consistency

**Component Architecture**
- Modular component structure with separation of concerns:
  - `TerminalChat`: UDP message display and input with auto-scroll
  - `FileTransfer`: TCP file upload with drag-and-drop support
  - `MetricsChart`: Real-time Chart.js visualization of network metrics
  - `StatusBar`: Connection and encryption status indicators
  - `GlassCard`: Reusable glassmorphism container components
- Custom UI components built on Radix UI primitives for accessibility

### Backend Architecture

**Server Framework**
- Express.js HTTP server with TypeScript
- Node.js HTTP server wrapped for WebSocket upgrade support
- Socket.IO server for real-time event broadcasting

**Real-time Communication**
- Socket.IO manages bidirectional client-server events with typed interfaces
- Custom `NetworkSimulator` class simulates UDP and TCP protocols:
  - UDP server (port 41234) for chat messages with latency tracking
  - TCP server (port 41235) for chunked file transfers
  - EventEmitter pattern for decoupled event handling
- Automatic metrics collection and broadcasting every 2 seconds

**Security & Encryption**
- AES-256-GCM encryption for all transmitted data (messages and files)
- Session-based 256-bit encryption key generation
- Initialization vectors (IV) and authentication tags for message integrity
- Encryption wrapper functions (`encrypt`/`decrypt`) abstract cryptographic operations

**Data Flow**
1. Client emits events via Socket.IO (message send, file upload)
2. Server encrypts data using AES-256-GCM
3. NetworkSimulator processes through simulated UDP/TCP protocols
4. Events broadcast to all connected clients with metrics
5. Client decrypts and updates UI reactively

**Build System**
- Vite handles client bundling with HMR in development
- esbuild bundles server code with selective dependency bundling (allowlist strategy)
- Separate build outputs: `dist/public` for client, `dist/index.cjs` for server
- Development mode includes Replit-specific plugins for error overlays and cartographer

### External Dependencies

**Core Libraries**
- React & React DOM for UI rendering
- Socket.IO (client & server) for WebSocket communication
- Express.js for HTTP server and middleware
- Chart.js with react-chartjs-2 for real-time metric visualization
- Drizzle ORM configured for PostgreSQL (via Neon serverless driver)

**UI & Styling**
- Tailwind CSS with PostCSS for styling
- Radix UI primitives for accessible component foundations
- class-variance-authority (CVA) for type-safe variant styling
- clsx & tailwind-merge for conditional className merging
- Lucide React for icon system

**Type Safety & Validation**
- Zod for runtime schema validation
- drizzle-zod for database schema validation
- TypeScript with strict mode enabled across client/server/shared
- Shared type definitions in `shared/schema.ts` for client-server contract

**Development Tools**
- TSX for TypeScript execution in development
- Vite plugins for Replit integration (runtime error modal, dev banner, cartographer)
- Path aliases configured for `@/`, `@shared/`, `@assets/` imports

**Database**
- PostgreSQL via Neon serverless driver (`@neondatabase/serverless`)
- Drizzle ORM for type-safe database queries
- Migration system configured with drizzle-kit
- Note: Current implementation uses in-memory storage (`MemStorage`) for user data; database integration prepared but not actively used

**Session Management**
- Express session middleware configured
- connect-pg-simple for PostgreSQL session store (prepared but optional)
- In-memory storage fallback available via memorystore