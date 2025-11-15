# PRD: Authentication System

## Introduction/Overview

Implement a secure, multi-tenant authentication system using Supabase Auth that allows users to register, login, and access the Task Flow platform. This foundational feature enables user identity management and serves as the gateway to all protected features. The system will support email/password authentication with automatic organization creation for new users, following Next.js 16 server-first patterns.

**Problem it solves:** Without authentication, we cannot identify users, protect sensitive healthcare data, or implement multi-tenant isolation required for HIPAA compliance.

## Goals

1. Enable users to create accounts and login securely using email/password
2. Establish multi-tenant architecture with Row-Level Security (RLS) from day one
3. Implement role-based access control (Admin and User roles)
4. Provide seamless authentication experience with auto-login after registration
5. Follow Next.js 16 server-first architecture patterns with services layer
6. Ensure all auth flows are HIPAA-compliant with proper audit logging

## User Stories

**As a new user**, I want to register for an account so that I can start tracking provider enrollments.

**As a returning user**, I want to login with my credentials so that I can access my organization's enrollment data.

**As an admin user**, I want elevated permissions so that I can manage organization settings and users.

**As a system architect**, I want multi-tenant isolation so that each organization's data is completely separated.

## Functional Requirements

### Registration Flow
1. The system must provide a registration page at `/register`
2. The registration form must collect: email, password, full name, organization name
3. The system must validate email format and password strength (min 8 characters)
4. Upon successful registration, the system must:
   - Create a user account in Supabase Auth
   - Create a new organization record
   - Link the user to the organization with "admin" role
   - Create an audit log entry for account creation
   - Auto-login the user
   - Redirect to `/dashboard`
5. The system must display clear error messages for validation failures or duplicate emails

### Login Flow
6. The system must provide a login page at `/login`
7. The login form must collect: email and password
8. Upon successful login, the system must:
   - Authenticate via Supabase Auth
   - Create an audit log entry for login
   - Redirect to `/dashboard`
9. The system must display clear error messages for invalid credentials
10. The system must show a link to the registration page for new users

### Session Management
11. The system must maintain user sessions using Supabase Auth cookies
12. The system must protect all routes under `/dashboard` with authentication checks
13. The system must implement a `proxy.ts` file (Next.js 16 pattern) for route protection
14. The system must provide a logout action that clears the session and redirects to `/login`

### Database Schema
15. The system must create an `organizations` table with:
    - id (uuid, primary key)
    - name (text)
    - created_at (timestamp)
    - updated_at (timestamp)

16. The system must create a `users` table with:
    - id (uuid, primary key, references auth.users)
    - email (text)
    - full_name (text)
    - organization_id (uuid, references organizations)
    - role (enum: 'admin', 'user')
    - created_at (timestamp)
    - updated_at (timestamp)

17. The system must create an `audit_logs` table with:
    - id (uuid, primary key)
    - organization_id (uuid, references organizations)
    - user_id (uuid, references users, nullable)
    - action (text)
    - entity_type (text, nullable)
    - entity_id (uuid, nullable)
    - metadata (jsonb, nullable)
    - created_at (timestamp)

18. The system must implement Row-Level Security (RLS) policies on all tables to enforce multi-tenant isolation

### Services Layer
19. The system must implement an `authService` with methods:
    - `register(email, password, fullName, orgName, supabase)` → ServiceResult
    - `login(email, password, supabase)` → ServiceResult
    - `logout(supabase)` → ServiceResult
    - `getCurrentUser(supabase)` → ServiceResult

20. The system must implement an `auditService` with methods:
    - `log(action, userId, orgId, metadata, supabase)` → ServiceResult

21. All services must follow the framework-agnostic pattern (accept SupabaseClient as parameter)
22. All services must return typed `ServiceResult<T>` envelopes (never throw)

### UI Components
23. The registration page must include:
    - Email input field
    - Password input field (with visibility toggle)
    - Full name input field
    - Organization name input field
    - Submit button with loading state
    - Link to login page

24. The login page must include:
    - Email input field
    - Password input field (with visibility toggle)
    - Submit button with loading state
    - Link to registration page

25. Both forms must display validation errors inline
26. Both forms must be implemented as Server Actions (no client-side API calls)

### Authentication Guards
27. The system must implement a `requireAuth()` guard function that:
    - Checks for valid session
    - Redirects to `/login` if unauthenticated
    - Returns user object if authenticated

28. The system must implement a `requireAdmin()` guard function that:
    - Calls `requireAuth()`
    - Checks user role is 'admin'
    - Returns 403 error if not admin

## Non-Goals (Out of Scope)

- OAuth providers (Google, Microsoft, etc.) - future enhancement
- Magic link / passwordless authentication - future enhancement
- Email verification - future enhancement
- Password reset functionality - future enhancement (will add in next iteration)
- Multi-factor authentication (MFA) - future enhancement
- User profile editing - separate feature
- Organization user invites - separate feature
- Password strength indicator UI - future enhancement
- "Remember me" functionality - future enhancement

## Design Considerations

### UI/UX
- Use clean, professional design consistent with healthcare SaaS aesthetic
- Center-aligned forms on light background
- Clear visual hierarchy with proper spacing
- Accessible form labels and error messages
- Loading states for all async operations
- Mobile-responsive layouts

### Supabase Client Strategy
- Use RLS client (`createClient()`) for all user-facing operations
- Services receive client from caller (caller-controlled data access pattern)
- No direct Supabase calls in UI components - always use Server Actions

### Next.js 16 Patterns
- All pages are Server Components by default
- Use Server Actions for form submissions (no API routes for auth)
- Implement `proxy.ts` for route protection (not `middleware.ts`)
- Await all dynamic APIs (`cookies()`, `headers()`, etc.)

## Technical Considerations

### Dependencies to Install
```json
{
  "@supabase/supabase-js": "^2.45.0",
  "@supabase/ssr": "^0.5.0",
  "zod": "^3.23.0"
}
```

### Supabase Setup
- Create Supabase project (if not exists)
- Configure environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (for admin operations)

### Database Migrations
- Use Supabase SQL editor or migrations to create tables
- Enable RLS on all tables
- Create policies for organization-scoped access

### File Structure
```
lib/
  supabase/
    server.ts          # createClient() for Server Components/Actions
    client.ts          # createClient() for Client Components
  services/
    auth-service.ts    # Authentication business logic
    audit-service.ts   # Audit logging business logic
  auth/
    guards.ts          # requireAuth(), requireAdmin()
  types/
    service-result.ts  # ServiceResult<T> type
app/
  (auth)/
    login/
      page.tsx         # Login page (Server Component)
      actions.ts       # Login Server Action
    register/
      page.tsx         # Register page (Server Component)
      actions.ts       # Register Server Action
  (protected)/
    dashboard/
      page.tsx         # Protected dashboard
  proxy.ts             # Route protection (Next.js 16)
```

### Security Considerations
- Store passwords using Supabase Auth (bcrypt hashing)
- Use secure, httpOnly cookies for session management
- Implement CSRF protection via Supabase SSR package
- Validate all inputs with Zod schemas
- Log all authentication events for audit trail
- Ensure RLS policies prevent cross-tenant data access

## Success Metrics

1. **Functional Success:**
   - Users can register and are auto-logged in
   - Users can login with valid credentials
   - Invalid credentials are rejected with clear errors
   - Protected routes redirect unauthenticated users to login
   - RLS policies prevent cross-tenant data access

2. **Code Quality:**
   - All services return typed ServiceResult envelopes
   - No business logic in UI components
   - All async request APIs properly awaited
   - Zod validation on all form inputs

3. **Performance:**
   - Registration completes in < 2 seconds
   - Login completes in < 1 second
   - Page loads are instant (Server Components)

## Open Questions

1. Should we add a "Forgot Password" link on the login page now, or wait for password reset implementation?
   - **Recommendation:** Add the link but have it show "Coming soon" message for now

2. What should be the default landing page for unauthenticated users visiting `/`?
   - **Recommendation:** Redirect to `/login`

3. Should organization name be editable after creation?
   - **Recommendation:** Yes, but in separate Organization Settings feature

4. Do we need to validate organization name uniqueness?
   - **Recommendation:** No for V1, allow duplicate org names (users are isolated anyway)

5. Should we show a welcome message or onboarding flow after first registration?
   - **Recommendation:** Simple success message, redirect to empty dashboard (onboarding is separate feature)

