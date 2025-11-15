# 🏗️ Build Guide for Static Export

## Quick Start

### Standard Build (With API Routes)
```bash
npm run build
```
This builds the app with API routes. Note: This will fail with `output: 'export'` due to API route incompatibility.

### Static Export Build (Without API Routes)
```bash
npm run build:static
```
This temporarily moves API routes, builds the static export, then restores them.

## Build Options

### Option 1: Static Export (Recommended for Production)

**Steps:**
1. Run `npm run build:static`
2. This will:
   - Backup API routes to `src/app/api.backup`
   - Build static export
   - Restore API routes

**Output:** `out/` directory with static files

**Note:** API routes won't work in the static build. You'll need to:
- Use external API endpoints
- Or use static data files (see Option 2)

### Option 2: Static Data Generation

**Steps:**
1. Create a build script that fetches data at build time
2. Save data as JSON files in `public/data/`
3. Update API clients to fetch from static files in production

**Example:**
```typescript
// At build time
const events = await fetch('/api/events').then(r => r.json());
fs.writeFileSync('public/data/events.json', JSON.stringify(events));

// In client code
const events = await fetch('/data/events.json').then(r => r.json());
```

### Option 3: Hybrid Approach

**Steps:**
1. Keep API routes for development
2. Use static data for production
3. Switch based on environment variable

**Example:**
```typescript
const API_BASE = process.env.NEXT_PUBLIC_USE_STATIC_DATA 
  ? '/data' 
  : '/api';
```

## Troubleshooting

### Build Fails with "missing generateStaticParams"

**Cause:** Dynamic routes (both API routes and page routes) need `generateStaticParams()` for static export.

**Solutions:**

1. **For Server Components**:
   - Add `generateStaticParams()` function
   - Fetch all possible IDs at build time
   - Return array of params

2. **For Client Components**:
   - Client components cannot export `generateStaticParams()`
   - Options:
     a. Convert to server component wrapper
     b. Create `layout.tsx` with `generateStaticParams()`
     c. Accept that pages won't be pre-rendered (use fallback)

3. **For API Routes**:
   - Use `npm run build:static` to exclude API routes
   - Or convert to external API
   - Or use static data files

### Client Components with Dynamic Routes

**Issue:** Client components (`'use client'`) cannot export `generateStaticParams()`.

**Solutions:**

1. **Server Component Wrapper** (Recommended):
   ```tsx
   // page.tsx (server component)
   export async function generateStaticParams() {
     return [{ id: '1' }, { id: '2' }];
   }
   
   export default function Page({ params }) {
     return <ClientComponent params={params} />;
   }
   ```

2. **Layout with generateStaticParams**:
   ```tsx
   // layout.tsx
   export async function generateStaticParams() {
     return [];
   }
   ```

3. **Accept Dynamic Rendering**:
   - Pages will be generated on-demand
   - Works but not optimal for static export

### API Routes Don't Work After Static Export

**Cause:** Static export doesn't support API routes.

**Solutions:**
1. Use external API (Supabase, REST API, etc.)
2. Use static data files
3. Use a separate API server

## Current Implementation Status

✅ **Animation System**: Complete and working
✅ **3D Components**: Complete with fallbacks
✅ **React Query**: Set up and functional
✅ **Pages**: Enhanced with animations
⚠️ **API Routes**: Need migration for static export

## Next Steps

1. **Choose API Strategy**:
   - External API (Supabase, etc.)
   - Static data generation
   - Hybrid approach

2. **Update API Clients**:
   - Point to external API or static files
   - Update environment variables

3. **Test Build**:
   - Run `npm run build:static`
   - Verify static files in `out/`
   - Test in production environment

---

For more details, see:
- `IMPLEMENTATION_SUMMARY.md` - Full implementation details
- `STATUS.md` - Current status and issues
- `README_IMPLEMENTATION.md` - Quick start guide

