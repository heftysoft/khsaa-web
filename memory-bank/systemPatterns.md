# SYSTEM PATTERNS: KHSAA

## Code Organization Patterns

### Component Structure
- **Feature-based organization**: Components grouped by feature (about/, admin/, auth/, events/, etc.)
- **UI components**: Reusable components in `components/ui/`
- **Common components**: Shared components in `components/common/`
- **Feature components**: Feature-specific components in feature directories

### Naming Conventions
- **Components**: PascalCase (e.g., `EventDetails.tsx`, `UserActions.tsx`)
- **Files**: kebab-case for routes, PascalCase for components
- **Directories**: kebab-case (e.g., `membership-tiers/`, `payment-info/`)

### Route Groups
- `(auth)/` - Authentication-related routes (login, register)
- `(public)/` - Public-facing routes (about, events, gallery, etc.)
- `admin/` - Admin-only routes
- `dashboard/` - Authenticated user dashboard
- `api/` - API endpoints

## Data Access Patterns

### Prisma Usage
- Centralized database client in `lib/db.ts`
- Type-safe queries with Prisma Client
- Migrations for schema changes

### API Route Patterns
- RESTful API structure
- Route handlers in `app/api/` directory
- Dynamic routes with `[id]`, `[eventId]`, etc.
- Nested routes for related resources (e.g., `events/[eventId]/payments`)

## Authentication Patterns

### Session Management
- NextAuth.js session provider
- Session-based authentication
- Protected routes via layout components
- Profile guard component for profile completion

### Authorization
- Role-based access control (admin vs. regular users)
- Admin layout wrapper for admin routes
- Auth guard providers for route protection

## Form Patterns

### Form Handling
- React Hook Form for form state
- Zod for schema validation
- `@hookform/resolvers` for validation integration
- Form components from shadcn/ui

### Payment Forms
- Dedicated payment form component
- Event payment processing
- Membership payment handling

## UI/UX Patterns

### Component Patterns
- **Skeleton loaders**: Loading states (e.g., `EventDetailsSkeleton.tsx`)
- **Dialogs**: Modal dialogs for actions (e.g., `UserDetailsDialog.tsx`)
- **Data tables**: TanStack Table for admin interfaces
- **Cards**: Reusable card components (3D card variant available)

### State Management
- React Context for global state (session, theme, auth)
- Local state with React hooks
- Server state via API routes

### Styling Patterns
- Tailwind CSS utility classes
- Component-level styling
- Theme support (light/dark mode)
- Responsive design utilities

## File Upload Patterns
- SFTP configuration for file storage
- Upload API endpoint
- File upload component
- Image handling for gallery

## Error Handling Patterns
- API route error responses
- Form validation errors
- Toast notifications for user feedback
- Error boundaries (implicit via Next.js)

## Data Display Patterns

### Admin Interfaces
- Data tables with sorting, filtering, pagination
- Action buttons for CRUD operations
- Detail dialogs for viewing/editing
- Column definitions separated (e.g., `columns.tsx`)

### Public Interfaces
- Event listings and details
- Gallery with lightbox functionality
- Directory listings
- Profile displays

## Notification Patterns
- Notification API endpoints
- Notification component
- Toast notifications for actions

## Type Safety Patterns
- TypeScript throughout
- Type definitions in `types/` directory
- Prisma-generated types
- NextAuth type extensions

## Development Patterns
- Server-side rendering for initial load
- Client-side interactivity where needed
- API routes for data mutations
- Server components for data fetching

