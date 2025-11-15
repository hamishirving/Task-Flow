# Tasks: Authentication System

## Relevant Files

### To Be Created
- `lib/types/service-result.ts` - ServiceResult<T> type definition for typed error handling
- `lib/types/database.types.ts` - Database schema types (organizations, users, audit_logs)
- `lib/supabase/server.ts` - Supabase client factory for Server Components/Actions
- `lib/supabase/client.ts` - Supabase client factory for Client Components
- `lib/services/auth-service.ts` - Authentication business logic (register, login, logout)
- `lib/services/audit-service.ts` - Audit logging business logic
- `lib/auth/guards.ts` - Authentication guard functions (requireAuth, requireAdmin)
- `app/(auth)/login/page.tsx` - Login page (Server Component)
- `app/(auth)/login/actions.ts` - Login Server Action
- `app/(auth)/register/page.tsx` - Registration page (Server Component)
- `app/(auth)/register/actions.ts` - Registration Server Action
- `app/(protected)/dashboard/page.tsx` - Protected dashboard placeholder
- `proxy.ts` - Route protection proxy (Next.js 16 pattern, in project root)

### Created
- `supabase/config.toml` - Supabase project configuration (created)
- `.env.local` - Environment variables for Supabase configuration (created)
- `supabase/migrations/20251115190153_initial_schema.sql` - Database schema migration (created)

### To Be Modified
- `app/page.tsx` - Update to redirect to /login
- `app/layout.tsx` - Update metadata for Task Flow branding
- `next.config.ts` - Add any necessary configuration
- `README.md` - Document local setup steps (modified)
- `package.json` - Add Supabase and Zod dependencies (modified)

### Dependencies to Install
- `@supabase/supabase-js` - Supabase client library
- `@supabase/ssr` - Supabase SSR helpers for Next.js
- `zod` - Runtime type validation
- `supabase` (CLI, globally) - For local development and migrations

## Tasks

- [x] 1.0 Setup Project Dependencies and Supabase Local Environment
  - [x] 1.1 Install npm dependencies: `pnpm add @supabase/supabase-js @supabase/ssr zod`
  - [x] 1.2 Install Supabase CLI globally: `npm install -g supabase` (already installed v2.39.2)
  - [x] 1.3 Initialize Supabase in project: `supabase init`
  - [x] 1.4 Start Supabase local environment: `supabase start` (Docker required)
  - [x] 1.5 Create `.env.local` file with Supabase credentials from CLI output
  - [x] 1.6 Add `.env.local` to `.gitignore` if not already present (already covered by `.env*` pattern)
  - [x] 1.7 Document local setup steps in README.md

- [x] 2.0 Create Database Schema with Supabase CLI Migrations
  - [x] 2.1 Create migration file: `supabase migration new initial_schema`
  - [x] 2.2 Define `organizations` table with id, name, created_at, updated_at
  - [x] 2.3 Define `users` table with id (references auth.users), email, full_name, organization_id, role enum, timestamps
  - [x] 2.4 Define `audit_logs` table with id, organization_id, user_id, action, entity_type, entity_id, metadata (jsonb), created_at
  - [x] 2.5 Create role enum type: `user_role` with values 'admin', 'user'
  - [x] 2.6 Enable Row Level Security (RLS) on all three tables
  - [x] 2.7 Create RLS policy for organizations: users can only access their own organization
  - [x] 2.8 Create RLS policy for users: users can only access users in their organization
  - [x] 2.9 Create RLS policy for audit_logs: users can only access logs for their organization
  - [x] 2.10 Apply migration: `supabase migration up` (for local development)
  - [x] 2.11 Verify schema in Supabase Studio (http://localhost:54323) - Verified tables, RLS policies, and British spelling

- [x] 3.0 Implement Core Type System and Services Layer
  - [x] 3.1 Create `lib/types/service-result.ts` with ServiceResult<T> interface
  - [x] 3.2 Create `lib/types/database.types.ts` with Organisation, User, AuditLog, UserRole types
  - [x] 3.3 Create `lib/supabase/server.ts` with createClient() for Server Components/Actions using @supabase/ssr
  - [x] 3.4 Create `lib/supabase/client.ts` with createClient() for Client Components using @supabase/ssr
  - [x] 3.5 Create `lib/services/audit-service.ts` with log() method returning ServiceResult
  - [x] 3.6 Create `lib/services/auth-service.ts` with register() method (creates auth user, org, user record, audit log)
  - [x] 3.7 Implement login() method in auth-service (authenticates, logs audit entry)
  - [x] 3.8 Implement logout() method in auth-service (signs out, logs audit entry)
  - [x] 3.9 Implement getCurrentUser() method in auth-service (fetches user with org data)
  - [x] 3.10 Add Zod schemas for validation in auth-service (email, password, names)

- [x] 4.0 Build Authentication UI and Server Actions
  - [x] 4.1 Create route group `app/(auth)/` for unauthenticated pages
  - [x] 4.2 Create `app/(auth)/register/page.tsx` as Server Component with registration form
  - [x] 4.3 Create `app/(auth)/register/actions.ts` with registerAction Server Action
  - [x] 4.4 Implement form with email, password, full name, organization name fields
  - [x] 4.5 Add password visibility toggle (client component or native HTML)
  - [x] 4.6 Add inline validation error display
  - [x] 4.7 Add loading state to submit button
  - [x] 4.8 Add link to login page
  - [x] 4.9 Create `app/(auth)/login/page.tsx` as Server Component with login form
  - [x] 4.10 Create `app/(auth)/login/actions.ts` with loginAction Server Action
  - [x] 4.11 Implement form with email and password fields
  - [x] 4.12 Add password visibility toggle
  - [x] 4.13 Add inline validation error display
  - [x] 4.14 Add loading state to submit button
  - [x] 4.15 Add link to registration page
  - [x] 4.16 Update `app/layout.tsx` metadata (title: "Task Flow", description)
  - [x] 4.17 Update `app/page.tsx` to redirect unauthenticated users to /login

- [x] 5.0 Implement Route Protection and Session Management
  - [x] 5.1 Create `proxy.ts` in project root implementing Next.js 16 proxy pattern
  - [x] 5.2 Add session check for routes starting with `/dashboard` or `/(protected)`
  - [x] 5.3 Redirect unauthenticated users to /login
  - [x] 5.4 Create `lib/auth/guards.ts` with requireAuth() function
  - [x] 5.5 Implement requireAuth() to check session and redirect if needed
  - [x] 5.6 Implement requireAdmin() to check user role is 'admin'
  - [x] 5.7 Create route group `app/(protected)/` for authenticated pages
  - [x] 5.8 Create `app/(protected)/dashboard/page.tsx` with requireAuth() guard
  - [x] 5.9 Add basic dashboard UI showing user name and organization
  - [x] 5.10 Create logout Server Action in dashboard
  - [x] 5.11 Add logout button to dashboard
  - [x] 5.12 Ensure all async request APIs (cookies, headers) are properly awaited

- [ ] 6.0 Testing and Validation
  - [ ] 6.1 Test registration flow: create account, verify auto-login, check redirect to dashboard
  - [ ] 6.2 Test login flow: login with valid credentials, verify redirect to dashboard
  - [ ] 6.3 Test invalid credentials: verify error messages display correctly
  - [ ] 6.4 Test validation: verify email format and password length requirements
  - [ ] 6.5 Test duplicate email: verify appropriate error message
  - [ ] 6.6 Test route protection: verify unauthenticated access to /dashboard redirects to /login
  - [ ] 6.7 Test logout: verify session cleared and redirect to /login
  - [ ] 6.8 Test RLS policies: verify users cannot access other organizations' data
  - [ ] 6.9 Verify audit logs are created for registration, login, logout
  - [ ] 6.10 Test multi-tenant isolation: create two accounts, verify data separation
  - [ ] 6.11 Check TypeScript compilation: `pnpm build`
  - [ ] 6.12 Verify no console errors in browser during flows

