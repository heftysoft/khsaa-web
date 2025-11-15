# TECHNICAL CONTEXT: KHSAA

## Technology Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **UI Library**: React
- **Component Library**: Radix UI primitives
- **UI Framework**: shadcn/ui components
- **Styling**: Tailwind CSS
- **Form Handling**: React Hook Form with Zod validation
- **State Management**: React Context (Session, Theme, Auth)
- **Animations**: Framer Motion (motion.tsx component)

### Backend
- **Runtime**: Node.js
- **API**: Next.js API Routes
- **Database ORM**: Prisma
- **Authentication**: NextAuth.js with Prisma Adapter
- **File Storage**: SFTP (configured in configs/sftp.ts)

### Database
- **ORM**: Prisma
- **Models**:
  - User (with email optional)
  - Profile
  - Event
  - EventPayment
  - MembershipTier
  - Membership
  - Notification
  - Account (OAuth)
  - Session
  - Committee
  - Album
  - Gallery
  - PaymentInfo

### Development Tools
- **Package Manager**: npm
- **Build Tool**: Next.js build system + TypeScript compiler
- **Linting**: ESLint
- **Process Manager**: nodemon (for server.ts)
- **Containerization**: Docker (docker-compose.yml present)

## Architecture Patterns

### File Structure
```
src/
├── app/              # Next.js App Router
│   ├── (auth)/      # Auth route group
│   ├── (public)/    # Public route group
│   ├── admin/       # Admin routes
│   ├── api/         # API routes
│   └── dashboard/   # User dashboard
├── components/       # React components
├── lib/             # Utilities and configurations
├── hooks/           # Custom React hooks
├── types/           # TypeScript type definitions
└── configs/         # Configuration files
```

### API Route Structure
- `/api/auth/*` - Authentication endpoints
- `/api/users/*` - User management
- `/api/events/*` - Event management
- `/api/membership/*` - Membership operations
- `/api/gallery/*` - Gallery operations
- `/api/admin/*` - Admin-specific endpoints
- `/api/upload` - File upload endpoint

### Authentication Flow
- NextAuth.js with Prisma adapter
- Session-based authentication
- OAuth providers (Google, Facebook based on icons)
- Protected routes via middleware/layouts

### Data Flow
- Server Components for initial data fetching
- Client Components for interactivity
- API routes for mutations
- Prisma for database operations

## Configuration Files
- `next.config.ts` - Next.js configuration
- `tsconfig.json` - TypeScript configuration
- `tsconfig.server.json` - Server TypeScript config
- `prisma/schema.prisma` - Database schema
- `components.json` - shadcn/ui configuration
- `docker-compose.yml` - Docker configuration
- `nodemon.json` - Development server configuration

## Build & Deployment
- **Build Command**: `npm run build` (builds Next.js + compiles server.ts)
- **Start Command**: `npm start` (runs compiled server.js)
- **Development**: `npm run dev` (Next.js dev server)
- **Database**: Prisma migrations for schema changes

## Dependencies Highlights
- `@prisma/client` - Database client
- `@auth/prisma-adapter` - NextAuth Prisma integration
- `@tanstack/react-table` - Data tables
- `@uploadthing/react` - File uploads
- `@radix-ui/*` - UI primitives
- `next-auth` - Authentication

## Environment Considerations
- Production build outputs to `dist/` directory
- Server-side TypeScript compilation
- Environment variables for configuration
- SFTP configuration for file storage

