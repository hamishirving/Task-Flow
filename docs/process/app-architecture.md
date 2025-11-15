# Next.js 16 Services + Server-First Architecture

## Core Principles

1. **Services Layer Foundation** - All business logic lives in framework-agnostic services
2. **Server-First** - Default to Server Components; client code only for interactivity
3. **Deterministic Error Handling** - Never throw across network boundaries; use typed envelopes
4. **Caller-Controlled Data Access** - Calling context decides which DB client to use and passes it to services

## Architecture Structure

```text
app/
  api/              # HTTP envelopes → call services
  (protected)/      # Server Components + Server Actions → call services  
lib/
  services/         # Business logic (framework-agnostic)
  supabase/         # Database client factories (RLS, admin, org-scoped)
  auth/             # Authentication guards
```

## Next.js 16 Breaking Changes

### Mandatory Async Request APIs
```typescript
// All dynamic APIs must be awaited
export default async function Page({ 
  params,
  searchParams 
}: { 
  params: Promise<{ id: string }>
  searchParams: Promise<{ query?: string }>
}) {
  const { id } = await params
  const { query } = await searchParams
  const cookieStore = await cookies()
  const headersList = await headers()
}
```

### Middleware → Proxy
```typescript
// proxy.ts (replaces middleware.ts)
export default async function proxy(request: NextRequest) {
  // Session management, route protection, etc.
  return NextResponse.next()
}
```

**Note:** Runs on Node.js runtime. `middleware.ts` deprecated but still available for Edge.

### New Caching APIs
```typescript
import { revalidateTag, updateTag, refresh } from 'next/cache'

// Stale-while-revalidate (requires cacheLife profile)
revalidateTag('blog-posts', 'max')  // Background revalidation
revalidateTag('products', { expire: 3600 })

// Read-your-writes (Server Actions only)
updateTag('user-123')  // Immediate refresh

// Refresh uncached data only (Server Actions only)
refresh()  // Updates dynamic content without touching cache
```

**Migration:** `revalidateTag(tag)` deprecated → `revalidateTag(tag, profile)`

### Cache Components Model
```typescript
// next.config.ts
const nextConfig = {
  cacheComponents: true,  // Opt-in caching
}

// In components
"use cache"
export async function CachedComponent() {
  // Output will be cached
}
```

**Important:** All dynamic code executes at request time by default. Caching is opt-in.

### Other Key Changes
- **Turbopack** is now default bundler (use `--webpack` flag to opt out)
- **Image defaults:** `minimumCacheTTL: 14400` (4hrs), `qualities: [75]`, `maximumRedirects: 3`
- **Node.js 20.9+** required (18 no longer supported)

## Services Layer Pattern

### Service Result Type
```typescript
export type ServiceResult<T> = {
  success: boolean
  data?: T
  error?: string
  code?: string
}
```

### Framework-Agnostic Service
```typescript
// lib/services/item-service.ts
import type { SupabaseClient } from '@supabase/supabase-js'

export const itemService = {
  async create(
    itemData: CreateItemInput,
    userId: string,
    supabase: SupabaseClient  // Caller passes DB client
  ): Promise<ServiceResult<Item>> {
    try {
      const { data, error } = await supabase
        .from('items')
        .insert({ ...itemData, created_by: userId })
        .select()
        .single()

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true, data }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }
    }
  }
}
```

**Key:** No Next.js, React, or HTTP types. Pure domain logic.

## Execution Contexts

### 1. Server Components (Default)
```typescript
// app/items/page.tsx
import { createClient } from '@/lib/supabase/server'
import { itemService } from '@/lib/services/item-service'

export default async function ItemsPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ category?: string }> 
}) {
  const { category } = await searchParams
  const supabase = await createClient()
  
  const result = await itemService.getItems({ category }, supabase)

  if (!result.success) {
    throw new Error(result.error)
  }

  return <ItemList items={result.data} />
}
```

### 2. Server Actions (UI Flows)
```typescript
// app/items/actions.ts
"use server"

import { createClient } from '@/lib/supabase/server'
import { itemService } from '@/lib/services/item-service'
import { revalidatePath } from 'next/cache'

// Note: When used with useActionState, signature is (prevState, formData)
export async function createItem(
  prevState: { success: boolean; error?: string } | null,
  formData: FormData
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { success: false, error: 'Authentication required' }
  }

  const result = await itemService.create(
    { title: formData.get('title') as string },
    user.id,
    supabase
  )
  
  if (result.success) {
    revalidatePath('/items', 'max')  // Note: cacheLife profile required
  }
  
  return result
}
```

**Important:** Use `useActionState` (not `useTransition`) for Server Actions with forms to properly handle redirects and state.

### 3. API Routes (External Access Only)
```typescript
// app/api/items/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { itemService } from '@/lib/services/item-service'

const QuerySchema = z.object({
  category: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).default(10)
})

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  
  // Auth check
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  // Validate input
  const params = Object.fromEntries(request.nextUrl.searchParams)
  const validation = QuerySchema.safeParse(params)
  
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Invalid parameters', details: validation.error.issues },
      { status: 400 }
    )
  }

  // Call service
  const result = await itemService.getItems(validation.data, supabase)
  
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }

  return NextResponse.json({ items: result.data })
}
```

### 4. Client Components (Interactivity Only)
```typescript
"use client"

import { useActionState } from 'react'
import { createItem } from '@/app/items/actions'

export default function ItemForm() {
  const [state, formAction, isPending] = useActionState(createItem, null)

  return (
    <form action={formAction}>
      {state && !state.success && (
        <div className="error">{state.error}</div>
      )}
      {/* Form fields */}
      <button disabled={isPending}>
        {isPending ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  )
}
```

**Note:** Always use `useActionState` for Server Actions with forms. It properly handles redirects, errors, and pending states. Avoid `useTransition` which interferes with redirects.

## Database Client Strategy

### Client Types
- **RLS Client:** User-scoped operations with Row Level Security
- **Admin Client:** System operations with service role privileges
- **Org-Scoped Client:** Organisation-level operations (if applicable)

### Caller Decides Pattern
```typescript
// User-scoped (RLS applied)
const supabase = await createClient()
const result = await service.getUserData(userId, supabase)

// System operations (admin privileges)
const result = await service.generateReports(supabaseAdmin)
```

## Authentication Patterns

### Proxy-Level Protection
```typescript
// proxy.ts
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  if (pathname.startsWith('/dashboard')) {
    const supabase = createProxyClient({ req: request })
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  
  return NextResponse.next()
}
```

### Page-Level Guards
```typescript
// lib/auth/guards.ts
export async function requireAuth() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')
  return user
}

// Usage in page
export default async function ProtectedPage() {
  await requireAuth()  // Guard at page level
  return <Dashboard />
}
```

## API Development Standards

### Mandatory Zod Validation
Every API route MUST validate input and output:

```typescript
import { z } from 'zod'

// Define schemas
const RequestSchema = z.object({
  query: z.string().min(1),
  limit: z.coerce.number().min(1).max(100).default(10)
})

const ResponseSchema = z.object({
  items: z.array(ItemSchema),
  total: z.number()
})

// Use in route
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams)
  const input = RequestSchema.parse(params)  // Throws on invalid
  
  // ... business logic
  
  const output = ResponseSchema.parse(result)  // Validate before sending
  return NextResponse.json(output)
}
```

### Schema Organisation
- **Domain schemas:** `lib/schemas/[domain].schemas.ts`
- **Inline schemas:** Simple cases in route files
- **Reusable patterns:** Extract common validation patterns

### Standard Error Responses
```typescript
// 400 Bad Request - Client validation error
{ error: 'Invalid input', details: zodError.issues }

// 401 Unauthorised - Authentication required
{ error: 'Unauthorised' }

// 403 Forbidden - Insufficient permissions
{ error: 'Forbidden' }

// 500 Internal Server Error - Server-side failure
{ error: 'Internal server error', code: 'SERVICE_ERROR' }
```

## Configuration Example

```typescript
// next.config.ts
const nextConfig = {
  // Cache Components (opt-in caching)
  cacheComponents: true,
  
  // Cache life profiles
  cacheLife: {
    frequent: {
      stale: 300,       // 5 minutes
      revalidate: 600,  // 10 minutes
      expire: 3600,     // 1 hour
    },
  },
  
  // React Compiler (stable)
  reactCompiler: true,
  
  // Turbopack filesystem caching (beta)
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
}

export default nextConfig
```

## Decision Framework

**When to use:**
- **Services:** All business logic, data operations, external integrations
- **Server Components:** Default for rendering and data fetching
- **Server Actions:** Form submissions, UI-driven mutations
- **API Routes:** External consumers, webhooks, mobile apps
- **Client Components:** Browser APIs, user interactions, real-time features

## Architecture Checklist

Before implementing any feature:

- [ ] Business logic in service?
- [ ] Service takes primitives and returns typed results?
- [ ] Database client passed from caller?
- [ ] Errors handled with typed envelopes?
- [ ] Authentication checked at boundary?
- [ ] Server Components used by default?
- [ ] Client Components only for interactivity?
- [ ] API routes have Zod validation?

## Migration from Next.js 15

1. Rename `middleware.ts` → `proxy.ts` (rename export to `proxy`)
2. Update `revalidateTag(tag)` → `revalidateTag(tag, 'max')`
3. Use `updateTag(tag)` in Server Actions for read-your-writes
4. Ensure all `params`, `searchParams`, `cookies()`, `headers()` are awaited
5. Review image configuration defaults
6. Consider enabling `cacheComponents: true` for opt-in caching