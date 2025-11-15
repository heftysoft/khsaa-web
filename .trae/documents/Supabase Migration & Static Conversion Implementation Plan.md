## Overview
- Incrementally migrate auth, storage, and admin operations to Supabase while keeping current Next API/Prisma paths as a guarded fallback.
- Convert server-dependent UI to client-safe patterns for a static build, preserving dashboard gating via Supabase session/profile state.
- Deliver admin event features (attendees, payments, tickets, verification, attendance) with clear role checks and audit logging.

## Phase 1 — Supabase Projects, Schema & RLS
- Create Supabase projects for dev/staging/prod; configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and service role for Edge Functions.
- Model tables in Supabase Postgres mirroring Prisma models: users, profiles, events, event_payments, memberships, membership_tiers, notifications, committee, albums, gallery.
- Preserve enums: role, status, payment_status, membership_type/period; add indexes aligned with current query patterns.
- Enable RLS on user-scoped tables.
  - Example policies:
    - Profiles: `SELECT/UPDATE` when `user_id = auth.uid()`; admins `ALL`.
    - Event payments: owners/admins `SELECT`; only admins `UPDATE` confirm/refund.
    - Notifications: `SELECT` where `user_id = auth.uid()`.
- Seed dev/staging from current DB exports; validate data parity (row counts, key relationships).

## Phase 2 — Auth Integration & Providers Refactor
- Introduce `SupabaseProvider` to initialize browser client and expose session/profile via context.
- Replace next-auth usage inside `AppProvider` with Supabase session (feature flag `ENABLE_SUPABASE_AUTH`).
- Map app roles/status into `public.profiles`; optionally add JWT claims via trigger/Edge Function.
- Migrate OAuth providers (Google/Facebook) in Supabase Auth; ensure profile provisioning on first login.
- Update client gating:
  - Replicate `ProfileGuard` using Supabase session and `profiles.membershipStatus`.
  - Port server-side dashboard layout checks to client-safe checks; optionally add middleware for non-static deployments.

## Phase 3 — Frontend Static Conversion
- Identify server components that rely on `db`/`auth()`; convert to client components using Supabase client calls or Edge Functions.
- Remove or wrap Next route handlers under `src/app/api/*` behind feature flag; replace with Supabase client/Edge Function calls.
- Introduce env validation module (zod) to assert required `NEXT_PUBLIC_*` at startup.
- Maintain a minimal `server.ts` only for local dev when needed; static build targets Netlify/Vercel.

## Phase 4 — Storage Migration
- Create buckets: `user-assets` (avatars, signatures), `event-photos`, `payment-proofs`.
- Define storage policies:
  - Writes restricted to `auth.uid()` for user-specific assets; admins full access; public/private read per bucket intent.
- Implement client uploads: `supabase.storage.from(bucket).upload(filePath, file, { onUploadProgress })`.
- Validate file size/type client-side; expose progress UI and detailed errors.
- Replace `basic-ftp` pathways with Supabase Storage (feature flag `ENABLE_SUPABASE_STORAGE`); support signed URLs for private content.

## Phase 5 — Event Admin Capabilities
- User management:
  - Add/remove attendees single/bulk; CSV/Excel import with validation & duplicate detection.
  - Search/filter by name/email/status/membership/payment state; data table with batch actions using existing shadcn + Tailwind v4 tokens.
- Payment processing:
  - Confirm/refund with audit trail (actor, time, reason) stored in `event_payments_audit`.
  - Statuses: pending/confirmed/refunded; list/filter; aggregate summaries.
- Ticket management:
  - Issue tickets per attendee with unique QR payload (ticket id + signature).
  - Customizable design: logo/colors/typography; templates.
  - Batch printing: compile multiple tickets into one PDF; preview.
- Verification system:
  - QR scanner interface via camera; manual code entry fallback.
  - Real-time responses: valid/invalid/already used with color-coded feedback.
  - Verification history: log scans (actor/device/time) with filters.
- Attendance tracking:
  - Quick status updates: registered/attended/no-show; reports and CSV export.
- Security & permissions:
  - Role-based access control via Supabase RLS/Edge Function checks (post-migration) or current `withAdminAuth` pattern (pre-migration).
  - Audit logging for admin actions; optional rate limiting for verification endpoints.

## Phase 6 — PDFs & Print
- Trigger on payment success (client confirmation or Edge Function sets status to confirmed).
- PDF generation client-side using a small library (e.g., `pdf-lib`) to embed event details, attendee info, transaction ID, QR code, and branding.
- Print preview modal; allow print and download; handle scaling for different devices.
- Graceful error handling; retries; actionable messages; telemetry hooks.

## Logging, Monitoring, CI/CD
- Frontend logging for user/admin interactions; error reporting (Sentry optional).
- Supabase Edge Function logs and metrics.
- Monitoring: alerts on storage/auth errors and edge exceptions; dashboards for event KPIs.
- CI/CD:
  - Frontend: install, lint, static build, deploy (Netlify/Vercel).
  - Backend: Supabase CLI migrations, storage policies, edge function deploy; environment promotion gates.
- Performance: Lighthouse audits; bundle analysis; lazy loading for admin screens; service worker caching tuned for static assets.

## Feature Flags & Rollback
- Feature flags to gate cutover:
  - `ENABLE_SUPABASE_AUTH`
  - `ENABLE_SUPABASE_STORAGE`
  - `ENABLE_EDGE_FUNCTIONS`
- Rollback plan:
  - Keep Prisma/Next API as fallback until full cutover.
  - Reversible migrations and data snapshots.
  - Switch flags to revert quickly if needed.

## Verification & Testing
- Unit tests: ticket issuance, verification logic, payment confirmation/refund, CSV import validation.
- Integration flows: add/remove attendees, batch ticket print, verification and attendance updates.
- Edge cases: duplicate imports, invalid QR, refund after confirm, concurrent verification races.
- Use Supabase dev project for integration tests; record fixtures for reproducibility.

## Immediate Deliverables (First Iteration)
- Supabase projects created, schema and RLS deployed for dev.
- `SupabaseProvider` added; `AppProvider` can switch via `ENABLE_SUPABASE_AUTH`.
- Client gating replicated with Supabase session/profile; dashboard remains functional.
- Storage buckets and basic client upload flow implemented behind `ENABLE_SUPABASE_STORAGE`.
- Documentation of env variables and setup notes in the repo’s config area (no secrets committed).

## Notes Mapped to Current Codebase
- `src/app/layout.tsx` uses `AppProvider` and `sonner` `Toaster` — will swap session source.
- `src/components/providers/app-provider.tsx` wraps `ThemeProvider` and `SessionProvider` — target for Supabase session replacement.
- `src/lib/auth.ts` implements next-auth with Prisma adapter — phased deprecation once Supabase Auth is active.
- `src/app/api/*` handlers cover admin/events/gallery/membership/notifications — to be replaced or proxied via Edge Functions.
- `src/lib/sftp.ts` & `src/app/api/upload/route.ts` — migrated to Supabase Storage with signed URLs.
- `src/app/dashboard/layout.tsx` & `src/components/auth/profile-guard.tsx` — gating logic reimplemented via Supabase session/profile.
