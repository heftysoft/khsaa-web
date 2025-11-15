# 🎨🎨🎨 ENTERING CREATIVE PHASE: ARCHITECTURE DESIGN 🎨🎨🎨

**Component**: Supabase Client Architecture  
**Task**: TASK-003 - Supabase Introduction - Full Client-Side Architecture Migration  
**Date**: 2025-01-27  
**Type**: Architecture Design

---

## COMPONENT DESCRIPTION

The Supabase Client Architecture is the foundational layer for all Supabase interactions in the KHSAA application. This component determines:

1. **How Supabase clients are initialized and managed** across the application
2. **Client instantiation pattern** (singleton vs. context provider vs. factory)
3. **Type safety strategy** (type generation, type inference, manual types)
4. **Server vs. client-side client handling** (for static export compatibility)
5. **Session management integration** with React components
6. **Error handling and retry strategies** at the client level

This architecture decision impacts every component that interacts with Supabase (database queries, auth, storage, edge functions) and must be designed before any implementation begins.

---

## REQUIREMENTS & CONSTRAINTS

### Functional Requirements
1. **Client-Side Only**: Must work with Next.js static export (`output: 'export'`)
2. **Type Safety**: Full TypeScript support with generated types from Supabase schema
3. **Session Management**: Real-time session updates and refresh handling
4. **Error Handling**: Consistent error handling across all Supabase operations
5. **Performance**: Efficient client initialization (no unnecessary re-initialization)
6. **React Integration**: Seamless integration with React hooks and components
7. **Multiple Environments**: Support for dev, staging, and production environments

### Technical Constraints
1. **No Server-Side Code**: Cannot use server-side Supabase clients (except for build-time SSG if needed)
2. **Browser-Only**: All clients must work in browser environment
3. **Next.js Static Export**: Must be compatible with `output: 'export'` configuration
4. **React Query Integration**: Should work seamlessly with existing React Query setup
5. **Existing Codebase**: Must integrate with existing `src/lib/api/*` structure

### Non-Functional Requirements
1. **Maintainability**: Easy to understand and modify
2. **Testability**: Easy to mock and test
3. **Scalability**: Handle multiple concurrent requests efficiently
4. **Developer Experience**: Clear API, good TypeScript autocomplete

---

## OPTIONS ANALYSIS

### Option 1: Singleton Pattern with Module-Level Client

**Description**: Create a single Supabase client instance at module level, exported as a singleton. All components import and use the same client instance.

**Implementation Approach**:
```typescript
// src/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

let supabaseClient: SupabaseClient<Database> | null = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
  }
  return supabaseClient
}

// Direct export for convenience
export const supabase = getSupabaseClient()
```

**Pros**:
- ✅ Simple and straightforward
- ✅ Single instance ensures consistency
- ✅ Low memory footprint
- ✅ Fast initialization (lazy loading)
- ✅ Easy to mock for testing
- ✅ No React context overhead
- ✅ Works well with static export

**Cons**:
- ❌ No automatic session refresh handling
- ❌ Manual session management required
- ❌ No built-in React integration
- ❌ Session changes don't propagate automatically
- ❌ Requires manual subscription to auth state changes

**Complexity**: Low  
**Implementation Time**: 2-3 hours  
**Scalability**: High  
**Type Safety**: High (with type generation)

---

### Option 2: React Context Provider Pattern

**Description**: Create a Supabase provider component that wraps the app and provides the client via React Context. Components access the client through a custom hook.

**Implementation Approach**:
```typescript
// src/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

export function createSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// src/providers/supabase-provider.tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { createSupabaseClient, type Database } from '@/lib/supabase/client'
import type { SupabaseClient, Session } from '@supabase/supabase-js'

const SupabaseContext = createContext<{
  supabase: SupabaseClient<Database>
  session: Session | null
} | null>(null)

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createSupabaseClient())
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data }) => setSession(data.session))

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    )

    return () => subscription.unsubscribe()
  }, [supabase])

  return (
    <SupabaseContext.Provider value={{ supabase, session }}>
      {children}
    </SupabaseContext.Provider>
  )
}

// src/hooks/use-supabase.ts
export function useSupabase() {
  const context = useContext(SupabaseContext)
  if (!context) throw new Error('useSupabase must be used within SupabaseProvider')
  return context
}
```

**Pros**:
- ✅ Built-in React integration
- ✅ Automatic session management
- ✅ Real-time session updates via context
- ✅ Easy to extend with additional state
- ✅ Follows React patterns
- ✅ Can integrate with other providers easily

**Cons**:
- ❌ Additional React context overhead
- ❌ Requires provider wrapper in app
- ❌ More complex setup
- ❌ Context re-renders on session changes
- ❌ Slightly more boilerplate

**Complexity**: Medium  
**Implementation Time**: 4-6 hours  
**Scalability**: High  
**Type Safety**: High (with type generation)

---

### Option 3: Hybrid Approach - Singleton with React Hooks

**Description**: Use a singleton client instance but provide React hooks for session management and convenience. Best of both worlds.

**Implementation Approach**:
```typescript
// src/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

let supabaseClient: SupabaseClient<Database> | null = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    )
  }
  return supabaseClient
}

export const supabase = getSupabaseClient()

// src/hooks/use-supabase.ts
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'

export function useSupabase() {
  return { supabase }
}

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return { session, loading }
}
```

**Pros**:
- ✅ Simple singleton pattern for client
- ✅ React hooks for session management
- ✅ No context provider required
- ✅ Automatic session refresh (via Supabase config)
- ✅ Flexible - use singleton directly or via hooks
- ✅ Minimal overhead
- ✅ Easy to test

**Cons**:
- ❌ Session state not shared via context (each hook manages own state)
- ❌ Multiple `useSession` calls create multiple subscriptions (can be optimized)
- ❌ Slightly more complex than pure singleton

**Complexity**: Medium  
**Implementation Time**: 3-5 hours  
**Scalability**: High  
**Type Safety**: High (with type generation)

---

### Option 4: Factory Pattern with Environment-Specific Clients

**Description**: Create a factory function that generates clients based on environment, with support for multiple client instances if needed.

**Implementation Approach**:
```typescript
// src/lib/supabase/factory.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

type ClientConfig = {
  url: string
  anonKey: string
  options?: ClientOptions
}

const clients = new Map<string, SupabaseClient<Database>>()

export function createSupabaseClient(config?: Partial<ClientConfig>) {
  const url = config?.url || process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anonKey = config?.anonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const cacheKey = `${url}:${anonKey}`

  if (clients.has(cacheKey)) {
    return clients.get(cacheKey)!
  }

  const client = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    },
    ...config?.options
  })

  clients.set(cacheKey, client)
  return client
}

// Default client
export const supabase = createSupabaseClient()
```

**Pros**:
- ✅ Flexible - can create multiple clients if needed
- ✅ Environment-specific configuration
- ✅ Client caching prevents duplicate instances
- ✅ Easy to test with different configs
- ✅ Supports advanced use cases

**Cons**:
- ❌ More complex than needed for most use cases
- ❌ Overkill for single-environment apps
- ❌ Additional abstraction layer
- ❌ More code to maintain

**Complexity**: High  
**Implementation Time**: 5-7 hours  
**Scalability**: Very High  
**Type Safety**: High (with type generation)

---

## TYPE GENERATION STRATEGY

### Strategy 1: Supabase CLI Type Generation (Recommended)

**Description**: Use Supabase CLI to generate TypeScript types from the database schema.

**Implementation**:
```bash
# Install Supabase CLI
npm install -D supabase

# Generate types
npx supabase gen types typescript --project-id <project-id> > src/lib/supabase/types.ts
```

**Pros**:
- ✅ Always in sync with database schema
- ✅ Automatic type updates
- ✅ Full type coverage
- ✅ Official Supabase approach

**Cons**:
- ❌ Requires Supabase CLI setup
- ❌ Requires project ID access
- ❌ Types need regeneration after schema changes

**Recommendation**: Use this as primary strategy

---

### Strategy 2: Manual Type Definitions

**Description**: Manually define TypeScript types based on Prisma schema or database inspection.

**Pros**:
- ✅ No external dependencies
- ✅ Full control over types
- ✅ Can customize types

**Cons**:
- ❌ Manual maintenance required
- ❌ Can get out of sync with database
- ❌ Time-consuming
- ❌ Error-prone

**Recommendation**: Use only as fallback or for custom types

---

### Strategy 3: Type Inference from Queries

**Description**: Use TypeScript's type inference from Supabase query results.

**Pros**:
- ✅ No type generation needed
- ✅ Types inferred automatically
- ✅ Less setup

**Cons**:
- ❌ Less type safety
- ❌ No autocomplete for table/column names
- ❌ Types not available before query execution

**Recommendation**: Not recommended as primary strategy

---

## RECOMMENDED APPROACH

### Selected Option: **Option 3 - Hybrid Approach (Singleton with React Hooks)**

**Rationale**:

1. **Best Balance**: Combines simplicity of singleton with React integration benefits
2. **Static Export Compatible**: Works perfectly with Next.js static export
3. **Performance**: Minimal overhead, efficient client reuse
4. **Developer Experience**: Simple API, good TypeScript support
5. **Flexibility**: Can use singleton directly or via hooks
6. **Session Management**: Built-in hooks handle session state efficiently
7. **Proven Pattern**: Similar to how many libraries handle client instances

### Type Generation Strategy: **Strategy 1 - Supabase CLI Type Generation**

**Rationale**:
- Official Supabase approach
- Always in sync with database
- Best type safety and autocomplete

---

## IMPLEMENTATION GUIDELINES

### 1. Client Initialization

```typescript
// src/lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

let supabaseClient: SupabaseClient<Database> | null = null

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabaseClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!url || !anonKey) {
      throw new Error('Missing Supabase environment variables')
    }

    supabaseClient = createClient<Database>(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: typeof window !== 'undefined' ? window.localStorage : undefined
      },
      global: {
        headers: {
          'x-client-info': 'khsaa-web@1.0.0'
        }
      }
    })
  }

  return supabaseClient
}

// Export singleton for direct use
export const supabase = getSupabaseClient()
```

### 2. React Hooks

```typescript
// src/hooks/use-supabase.ts
'use client'
import { supabase } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/types'

export function useSupabase(): SupabaseClient<Database> {
  return supabase
}

// src/hooks/use-session.ts
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setLoading(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setSession(session)
          setLoading(false)
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { session, loading }
}

// src/hooks/use-user.ts
'use client'
import { useSession } from './use-session'
import type { User } from '@supabase/supabase-js'

export function useUser() {
  const { session, loading } = useSession()
  return {
    user: session?.user ?? null,
    loading
  }
}
```

### 3. Type Generation Setup

```bash
# package.json scripts
{
  "scripts": {
    "supabase:types": "supabase gen types typescript --project-id $SUPABASE_PROJECT_ID > src/lib/supabase/types.ts"
  }
}
```

```typescript
// src/lib/supabase/types.ts (generated file)
// This file is auto-generated - do not edit manually
// Run: npm run supabase:types

export type Database = {
  public: {
    Tables: {
      // ... generated types
    }
    Views: {
      // ... generated types
    }
    Functions: {
      // ... generated types
    }
  }
}
```

### 4. Error Handling Utility

```typescript
// src/lib/supabase/errors.ts
import type { PostgrestError } from '@supabase/supabase-js'

export class SupabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: string,
    public hint?: string
  ) {
    super(message)
    this.name = 'SupabaseError'
  }

  static fromPostgrestError(error: PostgrestError): SupabaseError {
    return new SupabaseError(
      error.message,
      error.code,
      error.details,
      error.hint
    )
  }
}

export function handleSupabaseError(error: unknown): never {
  if (error instanceof SupabaseError) {
    throw error
  }
  
  if (error && typeof error === 'object' && 'code' in error) {
    throw SupabaseError.fromPostgrestError(error as PostgrestError)
  }
  
  throw new SupabaseError('An unknown error occurred')
}
```

### 5. Query Helper Pattern

```typescript
// src/lib/supabase/queries/events.ts
import { supabase } from '../client'
import { handleSupabaseError } from '../errors'
import type { Database } from '../types'

export async function getEvents() {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  return data
}
```

### 6. Integration with React Query

```typescript
// src/hooks/use-events.ts
import { useQuery } from '@tanstack/react-query'
import { getEvents } from '@/lib/supabase/queries/events'

export function useEvents() {
  return useQuery({
    queryKey: ['events'],
    queryFn: getEvents
  })
}
```

---

## ARCHITECTURE DIAGRAM

```mermaid
graph TD
    subgraph "Application Layer"
        A1["React Components"]
        A2["React Hooks<br/>(useSupabase, useSession)"]
        A3["React Query Hooks"]
    end

    subgraph "Supabase Client Layer"
        B1["Singleton Client<br/>(supabase)"]
        B2["Query Helpers<br/>(queries/*.ts)"]
        B3["Error Handlers<br/>(errors.ts)"]
    end

    subgraph "Type System"
        C1["Generated Types<br/>(types.ts)"]
        C2["TypeScript Types"]
    end

    subgraph "Supabase Services"
        D1["Database<br/>(Postgres + RLS)"]
        D2["Auth<br/>(Sessions)"]
        D3["Storage<br/>(Files)"]
        D4["Edge Functions<br/>(Optional)"]
    end

    A1 --> A2
    A1 --> A3
    A2 --> B1
    A3 --> B2
    B2 --> B1
    B1 --> B3
    B1 --> C1
    C1 --> C2
    B1 --> D1
    B1 --> D2
    B1 --> D3
    B1 --> D4

    style B1 fill:#4da6ff,stroke:#0066cc,color:white
    style C1 fill:#4dbb5f,stroke:#36873f,color:white
    style D1 fill:#ffa64d,stroke:#cc7a30,color:white
```

---

## VERIFICATION CHECKPOINT

### Requirements Verification

- ✅ **Client-Side Only**: Singleton pattern works with static export
- ✅ **Type Safety**: Type generation strategy provides full type safety
- ✅ **Session Management**: React hooks handle session state
- ✅ **Error Handling**: Error utility provides consistent handling
- ✅ **Performance**: Singleton ensures efficient client reuse
- ✅ **React Integration**: Hooks provide seamless React integration
- ✅ **Multiple Environments**: Environment variables support multiple environments

### Technical Constraints Verification

- ✅ **No Server-Side Code**: All code is client-side compatible
- ✅ **Browser-Only**: Uses browser localStorage for session persistence
- ✅ **Next.js Static Export**: Fully compatible with `output: 'export'`
- ✅ **React Query Integration**: Query helpers work with React Query
- ✅ **Existing Codebase**: Can integrate with existing `src/lib/api/*` structure

### Implementation Readiness

- ✅ Architecture decision documented
- ✅ Implementation guidelines provided
- ✅ Code examples included
- ✅ Type generation strategy defined
- ✅ Error handling approach defined
- ✅ Integration patterns documented

---

## NEXT STEPS

1. **Generate Types**: Set up Supabase CLI and generate initial types
2. **Create Client Module**: Implement `src/lib/supabase/client.ts`
3. **Create Hooks**: Implement `use-supabase.ts` and `use-session.ts`
4. **Create Error Utilities**: Implement error handling utilities
5. **Create Query Helpers**: Start migrating API calls to Supabase queries
6. **Update Existing Code**: Integrate with existing React Query setup

---

# 🎨🎨🎨 EXITING CREATIVE PHASE - DECISION MADE 🎨🎨🎨

**Decision**: Hybrid Approach (Singleton with React Hooks) + Supabase CLI Type Generation  
**Status**: ✅ Ready for Implementation  
**Next Mode**: IMPLEMENT MODE

