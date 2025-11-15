## Scope & Principles
Deliver a comprehensive admin event management feature within the current Next.js + Prisma + NextAuth stack, following existing UI/UX and coding conventions (Radix/shadcn components, Tailwind v4, App Router). Secure operations with role-based access and thorough tests.

## Data Model Extensions (Prisma)
1. Ticket: ties user to event with QR payload and status
   - `id`, `eventId`, `userId`, `qrCodeData`, `status` (ISSUED, USED, VOID), `issuedAt`, `usedAt`
2. Attendance: per-event user attendance record
   - `id`, `eventId`, `userId`, `status` (REGISTERED, ATTENDED, NO_SHOW), `checkedAt`
3. VerificationLog: append-only log
   - `id`, `ticketId`, `verifiedByUserId`, `status` (VALID, INVALID, USED), `timestamp`, `deviceInfo`
4. Payment audit: extend `EventPayment` with `auditTrail` (JSON), add `REFUNDED` to `PaymentStatus`

## API Routes (App Router under `src/app/api/admin/events/*`)
- Users
  - `POST /events/{id}/attendees`: add/remove attendee(s); accepts single or bulk payload
  - `POST /events/{id}/attendees/import`: CSV/Excel bulk import (server-side parse; validation feedback)
  - `GET /events/{id}/attendees`: search/filter (name, email, status)
- Payments
  - `POST /events/{id}/payments/{paymentId}/confirm`: mark confirmed; append audit entry
  - `POST /events/{id}/payments/{paymentId}/refund`: mark refunded; audit trail
  - `GET /events/{id}/payments`: list with statuses (pending/confirmed/refunded)
  - `GET /events/{id}/payments/{paymentId}/receipt`: generate receipt payload
- Tickets
  - `POST /events/{id}/tickets/issue`: issue tickets for users or all attendees
  - `GET /events/{id}/tickets`: list; support batch print data
  - `POST /events/{id}/tickets/{ticketId}/void`: void ticket
- Verification
  - `POST /events/{id}/verify`: validate QR (payload), mark used if valid; write `VerificationLog`
  - `GET /events/{id}/verification/logs`: paginated logs
- Attendance
  - `POST /events/{id}/attendance/{userId}`: update status (registered/attended/no-show)
  - `GET /events/{id}/attendance/report`: aggregated report; export CSV

All admin endpoints guarded with `withAdminAuth`; standardized JSON responses and error handling.

## Admin UI (Pages & Components)
- `src/app/admin/events/[id]/attendees`: table with search/filter; add/remove; bulk import dialog
- `src/app/admin/events/[id]/payments`: table with status chips; confirm/refund actions; receipt view
- `src/app/admin/events/[id]/tickets`: issue tickets, design customization (brand colors/logo); batch print modal
- `src/app/admin/events/[id]/verify`: QR scanner interface; real-time status; recent verifications list
- `src/app/admin/events/[id]/attendance`: status updates, charts, export

UI patterns: use shadcn `Table`, `Dialog`, `Badge`, `AlertDialog`, `Form` (react-hook-form + zod), `Toast` via `sonner`; respect Tailwind v4 tokens.

## Ticket & PDF/Print
- QR generation: library (`qrcode` or `qrcode.react`), embed in ticket canvas
- PDF: client-side with `pdf-lib` template; include event details, user name, ticket ID, QR, branding
- Batch printing: compile multiple tickets into a single PDF; print preview modal

## QR Verification
- Scanner: web camera using `html5-qrcode` or similar; fall back to manual code entry
- On scan: call `POST /verify` endpoint; show status (valid/invalid/used), color-coded; log result

## Security & Permissions
- Role-based access: restrict to `ADMIN` and designated moderators
- Audit logging: write to `VerificationLog` and payment audit trails; include `verifiedByUserId`
- Rate limiting on verification endpoint; input validation with zod

## Testing Strategy
- Unit tests: API handlers (add/remove attendees, confirm/refund, verify), ticket issuance logic, PDF generation helpers
- Integration: flows for import, verification, batch print; mock DB and storage
- Edge cases: duplicate attendees, invalid QR, refund after confirm, concurrent verification

## Deliverables
- Prisma migrations for new tables/enums and indexes
- API routes implemented with consistent patterns and guards
- Admin UI pages with tables, dialogs, scanners, and print features
- Tests covering critical paths and edge cases
- Documentation describing flows, permissions, and operational procedures

## Phased Execution
1) Schema + endpoints scaffolding; 2) Attendees + payments screens; 3) Tickets + PDF + batch printing; 4) Verification + logs + attendance; 5) Testing + docs + polish

Confirm to proceed and I will start implementing the schema changes and core endpoints.