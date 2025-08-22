# Skill Swap Platform

## Overview

This is a full-stack skill exchange platform built with a modern web stack that connects learners with teachers for peer-to-peer skill sharing. The application allows users to create profiles, list their skills as either a teacher or learner, discover other users, and communicate through an integrated messaging system. The platform includes user authentication, skill matching, rating/review systems, and real-time messaging capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Tailwind CSS with shadcn/ui component library for consistent design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation
- **Authentication**: Session-based authentication with protected routes

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Passport.js with local strategy and bcrypt for password hashing
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API with structured error handling

### Database Design
- **Primary Database**: PostgreSQL for relational data
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Key Entities**:
  - Users (profiles, authentication)
  - Skills (categorized skill definitions)
  - UserSkills (many-to-many relationship for teaching/learning)
  - Reviews (rating system for skill exchanges)
  - Messages (direct messaging between users)
  - SkillMatches (matching algorithm results)

### Authentication & Authorization
- **Strategy**: Session-based authentication using Passport.js
- **Password Security**: bcrypt with salt for password hashing
- **Session Storage**: PostgreSQL-backed session store for scalability
- **Route Protection**: Protected route components for authenticated-only pages

### Code Organization
- **Monorepo Structure**: Shared TypeScript types between client and server
- **Client Structure**: Component-based architecture with pages, components, hooks, and utilities
- **Server Structure**: Layered architecture with routes, storage layer, and authentication
- **Shared Schema**: Centralized Zod schemas for validation and type generation

## External Dependencies

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Session Store**: connect-pg-simple for PostgreSQL session persistence

### UI & Styling
- **Radix UI**: Headless UI components for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **shadcn/ui**: Pre-built component library with Tailwind CSS

### Development & Build Tools
- **TypeScript**: Type safety across the entire stack
- **Vite**: Development server and build tool with HMR
- **ESBuild**: Fast bundling for server-side code
- **Drizzle Kit**: Database migration and introspection tools

### Authentication & Security
- **Passport.js**: Authentication middleware with local strategy
- **bcryptjs**: Password hashing library
- **express-session**: Session management middleware

### Data Fetching & Validation
- **TanStack Query**: Server state management and caching
- **Zod**: Schema validation and TypeScript type generation
- **React Hook Form**: Form state management with validation

### Development Environment
- **Replit Integration**: Runtime error overlay and development banner
- **WebSocket Support**: Infrastructure for future real-time features