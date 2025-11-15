# Supabase Migration Quick Start Guide

This guide will help you complete the Supabase migration setup and testing.

## ✅ What's Already Done

All code implementation is complete:
- ✅ Supabase client architecture
- ✅ All database migrations (SQL files)
- ✅ All RLS policies (SQL files)
- ✅ All API clients migrated
- ✅ All React Query hooks created
- ✅ Authentication system migrated
- ✅ File upload system migrated

## 🚀 Quick Start Steps

### Step 1: Create Supabase Project (5 minutes)

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in:
   - **Project Name**: `khsaa-dev` (or your preferred name)
   - **Database Password**: (save this securely)
   - **Region**: Choose closest to your users
4. Wait for project to be created (~2 minutes)

### Step 2: Configure Environment Variables (2 minutes)

1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy your:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key
3. Create `.env.local` file in project root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   SUPABASE_PROJECT_REF=your-project-ref
   ```

### Step 3: Deploy Database Schema (10 minutes)

**Option A: Using Supabase Dashboard (Recommended)**

1. Go to **SQL Editor** in Supabase Dashboard
2. Open `supabase/migrations/20250127000000_initial_schema.sql`
3. Copy entire contents and paste into SQL Editor
4. Click "Run" (or press Cmd/Ctrl + Enter)
5. Wait for execution to complete
6. Repeat for `supabase/migrations/20250127000001_rls_policies.sql`

**Option B: Using Supabase CLI**

```bash
# Install Supabase CLI
npm install -g supabase

# Link your project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

### Step 4: Link Project and Generate TypeScript Types (5 minutes)

**Option A: Link Project (Recommended)**

```bash
# Link your Supabase project
npm run supabase:link
# Or: supabase link --project-ref your-project-ref

# Generate types from linked project
npm run supabase:types
```

**Option B: Use Project ID Directly**

```bash
# Set environment variable
export SUPABASE_PROJECT_REF=your-project-ref

# Generate types
npm run supabase:types:project
```

**Note**: See `SUPABASE_TYPE_GENERATION.md` for detailed instructions and troubleshooting.

### Step 5: Create Storage Buckets (5 minutes)

1. Go to **Storage** in Supabase Dashboard
2. Click "New bucket"
3. Create `khsaa-public`:
   - **Name**: `khsaa-public`
   - **Public bucket**: ✅ Yes
   - Click "Create bucket"
4. Create `khsaa-private`:
   - **Name**: `khsaa-private`
   - **Public bucket**: ❌ No
   - Click "Create bucket"

### Step 6: Configure Auth Providers (10 minutes)

1. Go to **Authentication** → **Providers** in Supabase Dashboard
2. **Email/Password**: Already enabled by default
3. **Google OAuth**:
   - Enable Google provider
   - Add your Google OAuth credentials
   - Add redirect URL: `https://your-project.supabase.co/auth/v1/callback`
4. **Facebook OAuth**:
   - Enable Facebook provider
   - Add your Facebook OAuth credentials
   - Add redirect URL: `https://your-project.supabase.co/auth/v1/callback`

### Step 7: Test the Application (15 minutes)

1. Start development server:
   ```bash
   npm run dev
   ```

2. Test authentication:
   - Try registering a new user
   - Try logging in
   - Try OAuth login (Google/Facebook)

3. Test data fetching:
   - Navigate to Events page
   - Navigate to Gallery page
   - Check browser console for errors

4. Test file upload:
   - Try uploading a profile photo
   - Try uploading an event image

## 📋 Component Update Checklist

After Supabase is set up, update these components:

### High Priority
- [ ] `src/app/dashboard/profile/page.tsx` - Use `useProfile()` and `useUpdateProfile()`
- [ ] `src/components/admin/user-actions.tsx` - Use `useVerifyUser()` and `useRejectUser()`
- [ ] `src/app/admin/committee/page.tsx` - Use `useCommittees()` hooks
- [ ] `src/app/admin/payment-info/page.tsx` - Use `usePaymentInfo()` hooks

### Medium Priority
- [ ] Update all file upload calls to use new upload helpers
- [ ] Replace NextAuth `useSession` with Supabase `useSession`
- [ ] Update any remaining API route calls

### Low Priority
- [ ] Remove Prisma imports from components
- [ ] Clean up unused dependencies

## 🧪 Testing Checklist

- [ ] User registration works
- [ ] User login works
- [ ] OAuth login works (Google/Facebook)
- [ ] Events page loads and displays events
- [ ] Gallery page loads and displays images
- [ ] Profile page loads and can be updated
- [ ] File uploads work (avatars, photos, etc.)
- [ ] Admin functions work (user verification, committee management)
- [ ] RLS policies work (users can only see their own data)
- [ ] Storage bucket policies work (public/private access)

## 🐛 Troubleshooting

### "Missing Supabase environment variables"
- Check that `.env.local` exists and has correct values
- Restart development server after adding env vars

### "Failed to fetch" errors
- Check that database migrations have been run
- Check browser console for specific error messages
- Verify RLS policies are deployed

### "Upload failed" errors
- Check that storage buckets are created
- Verify bucket policies allow uploads
- Check file size limits

### Type errors
- Run `npm run supabase:types` to regenerate types
- Check that migrations have been run

## 📚 Documentation

- **Full Status**: See `SUPABASE_IMPLEMENTATION_STATUS.md`
- **Setup Guide**: See `supabase/README.md`
- **Tasks**: See `memory-bank/tasks.md`
- **Creative Decisions**: See `memory-bank/creative/creative-*.md`

## 🎯 Next Steps After Setup

1. **Test all functionality** thoroughly
2. **Update components** to use new hooks
3. **Migrate existing data** (if applicable)
4. **Remove old dependencies** (after testing)
5. **Deploy to production**

---

**Need Help?** Check the comprehensive status document: `SUPABASE_IMPLEMENTATION_STATUS.md`

