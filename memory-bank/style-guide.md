# STYLE GUIDE: KHSAA

## Code Style

### TypeScript
- Strict TypeScript configuration
- Explicit type annotations where beneficial
- Interface/type definitions in `types/` directory
- Prisma-generated types for database models

### React Components
- Functional components with TypeScript
- Props interfaces defined inline or in types
- Default exports for page components
- Named exports for reusable components

### File Organization
- One component per file (generally)
- Related components in feature directories
- Shared utilities in `lib/`
- Custom hooks in `hooks/`

## UI Component Standards

### Component Library
- **Base**: shadcn/ui components
- **Primitives**: Radix UI
- **Styling**: Tailwind CSS
- **Icons**: Custom SVG icons in `assets/icons/`

### Styling Approach
- Utility-first with Tailwind CSS
- Component variants via Tailwind classes
- Theme-aware styling (light/dark mode)
- Responsive design with Tailwind breakpoints

### Component Patterns
- Consistent use of shadcn/ui components
- Form components with validation
- Loading states with skeleton components
- Error states with appropriate messaging

## Design System

### Theme Support
- Light and dark mode
- Theme provider for global theme management
- Meta theme colors configured
- System preference detection

### Color Scheme
- Light mode: `#ffffff` background
- Dark mode: `#09090b` background
- Brand colors defined in site config

### Typography
- Geist font family (Next.js default)
- Font optimization via `next/font`

## Code Formatting

### Naming Conventions
- **Components**: PascalCase
- **Files**: Match component name or kebab-case for routes
- **Functions**: camelCase
- **Constants**: UPPER_SNAKE_CASE or camelCase
- **Types/Interfaces**: PascalCase

### File Extensions
- `.tsx` for React components
- `.ts` for TypeScript utilities and API routes
- `.css` for global styles

## Component Structure Template

```typescript
// Component imports
import { ... } from '...'

// Type definitions
interface ComponentProps {
  // props
}

// Component definition
export const Component = ({ ... }: ComponentProps) => {
  // Hooks
  // State
  // Effects
  // Handlers
  
  return (
    // JSX
  )
}
```

## API Route Structure

### Route Handler Pattern
```typescript
export async function GET(request: Request) {
  // Handler logic
}

export async function POST(request: Request) {
  // Handler logic
}
```

### Error Handling
- Try-catch blocks for error handling
- Appropriate HTTP status codes
- Error messages in responses

## Database Patterns

### Prisma Queries
- Type-safe queries
- Proper error handling
- Transaction usage where needed

### Migration Management
- Prisma migrations for schema changes
- Migration naming convention: descriptive names

## Accessibility

### UI Components
- Radix UI components (built-in accessibility)
- Proper ARIA labels where needed
- Keyboard navigation support
- Focus management

## Performance

### Optimization Patterns
- Server components for initial render
- Client components only when needed
- Image optimization (Next.js Image component)
- Code splitting via Next.js

## Documentation

### Code Comments
- JSDoc comments for complex functions
- Inline comments for non-obvious logic
- Component prop documentation

### README
- Project setup instructions
- Development workflow
- Deployment information

