# Supabase Setup Guide

This directory contains Supabase migrations and configuration for the KHSAA application.

## Directory Structure

```
supabase/
├── migrations/
│   ├── 20250127000000_initial_schema.sql    # Database schema
│   └── 20250127000001_rls_policies.sql      # Row Level Security policies
└── README.md                                 # This file
```

## Setup Instructions

### 1. Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project (or use existing)
3. Note your project URL and anon key from Settings > API

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env.local`
2. Fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_PROJECT_REF=your-project-ref
   ```

### 3. Run Migrations

#### Option A: Using Supabase Dashboard (Recommended for first-time setup)

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `migrations/20250127000000_initial_schema.sql`
4. Run the migration
5. Repeat for `migrations/20250127000001_rls_policies.sql`

#### Option B: Using Supabase CLI

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Link your project:
   ```bash
   supabase link --project-ref your-project-ref
   ```

3. Run migrations:
   ```bash
   supabase db push
   ```

### 4. Link Project and Generate TypeScript Types

**Option A: Link Project (Recommended)**

First, link your local project to your Supabase project:

```bash
# Link the project (replace with your project ref)
supabase link --project-ref your-project-ref

# Or use npm script:
export SUPABASE_PROJECT_REF=your-project-ref
npm run supabase:link
```

Then generate types:

```bash
npm run supabase:types
```

**Option B: Use Project ID Directly**

```bash
# Set environment variable
export SUPABASE_PROJECT_REF=your-project-ref

# Generate types
npm run supabase:types:project
```

**Note**: See `SUPABASE_TYPE_GENERATION.md` in project root for detailed instructions and troubleshooting.

This will generate types in `src/lib/supabase/types.ts` based on your database schema.

### 5. Configure Storage Buckets

1. Go to Storage in Supabase Dashboard
2. Create the following buckets:
   - `khsaa-public` (public read)
   - `khsaa-private` (authenticated read)

3. Configure bucket policies (see Storage Policies section below)

## Storage Buckets

### Bucket Structure

Based on the creative phase decision, we use a hybrid approach:

- **khsaa-public**: Public files (events, gallery, committee)
  - `events/{event_id}/` - Event photos
  - `gallery/{album_id}/` - Gallery images
  - `committee/{member_id}/` - Committee member photos

- **khsaa-private**: Private files (user assets, payment proofs)
  - `users/{user_id}/` - User avatars, signatures
  - `payments/{user_id}/{payment_id}/` - Payment proof images

### Storage Policies

**IMPORTANT**: Storage bucket policies must be configured for file uploads to work!

Configure these policies in Supabase Dashboard > Storage > Policies, or use the SQL migration file:
- `migrations/20250127000002_storage_policies.sql` - Complete storage policy definitions

#### khsaa-public bucket:
- **Public Read**: Allow public read access (SELECT)
- **Admin Upload**: Admins can upload files (INSERT)
- **Admin Update**: Admins can update files (UPDATE)
- **Admin Delete**: Admins can delete files (DELETE)

#### khsaa-private bucket:
- **Owner Read**: Users can read their own files (SELECT)
- **Admin Read**: Admins can read all files (SELECT)
- **Owner Write**: Users can upload their own files (INSERT)
- **Admin Full Access**: Admins can manage all files (INSERT, UPDATE, DELETE)

**Quick Setup**:
1. Go to Supabase Dashboard > Storage > Policies
2. For `khsaa-public` bucket, create INSERT policy:
   - Name: "Admins can upload to public bucket"
   - Operation: INSERT
   - WITH CHECK: `bucket_id = 'khsaa-public' AND EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'ADMIN')`
3. Repeat for UPDATE and DELETE operations
4. For SELECT, allow public access: `bucket_id = 'khsaa-public'`

## Database Schema

The database schema includes:

- **Enums**: User status, roles, payment status, membership types, etc.
- **Tables**: Profiles, events, memberships, notifications, gallery, etc.
- **Indexes**: Optimized for common queries
- **Triggers**: Auto-update timestamps, auto-create profiles on signup

## Row Level Security (RLS)

All tables have RLS enabled with policies that:

- Allow users to access their own data
- Allow admins to access all data
- Allow public read access for public data (events, gallery, committees)
- Restrict write operations to authorized users

## Helper Functions

The RLS policies use helper functions:

- `is_admin(user_uuid)`: Check if user is admin
- `owns_resource(resource_user_id)`: Check if user owns resource
- `is_event_organizer(event_uuid)`: Check if user is event organizer

## Migration Order

Migrations must be run in order:

1. `20250127000000_initial_schema.sql` - Creates schema, tables, indexes, triggers
2. `20250127000001_rls_policies.sql` - Creates RLS policies and helper functions

## Troubleshooting

### Migration Errors

If you encounter errors during migration:

1. Check that you're using the correct Supabase project
2. Verify environment variables are set correctly
3. Check Supabase dashboard for error details
4. Ensure you have the necessary permissions

### Type Generation Errors

If type generation fails:

1. Ensure migrations have been run successfully
2. Verify `SUPABASE_PROJECT_REF` is set correctly
3. Check that Supabase CLI is installed and linked
4. Try running: `supabase gen types typescript --linked > src/lib/supabase/types.ts`

## Next Steps

After completing setup:

1. ✅ Run migrations
2. ✅ Generate TypeScript types
3. ✅ Configure storage buckets
4. ✅ Test authentication flow
5. ✅ Test data access with RLS
6. ✅ Migrate existing data (if applicable)

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase TypeScript Guide](https://supabase.com/docs/guides/api/generating-types)
- [RLS Policies Guide](https://supabase.com/docs/guides/auth/row-level-security)

