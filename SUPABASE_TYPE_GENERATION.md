# Supabase TypeScript Type Generation Guide

## Overview

This guide explains how to generate TypeScript types from your Supabase database schema.

## Prerequisites

1. Supabase CLI installed (version 2.58.5 or later)
2. Supabase project created
3. Database migrations deployed

## Method 1: Using Linked Project (Recommended)

This method requires linking your local project to your Supabase project first.

### Step 1: Link Your Project

```bash
# Set your project reference (get this from Supabase dashboard URL)
export SUPABASE_PROJECT_REF=your-project-ref

# Link the project
npm run supabase:link

# Or manually:
supabase link --project-ref your-project-ref
```

### Step 2: Generate Types

```bash
npm run supabase:types
```

This uses the `--linked` flag, which reads the project reference from your local Supabase config.

## Method 2: Using Project ID Directly

If you prefer not to link the project, you can generate types using the project ID directly.

### Step 1: Set Environment Variable

```bash
# In your terminal
export SUPABASE_PROJECT_REF=your-project-ref

# Or add to .env.local (but note: npm scripts don't automatically load .env.local)
```

### Step 2: Generate Types

```bash
npm run supabase:types:project
```

**Note**: This method requires the `SUPABASE_PROJECT_REF` environment variable to be set in your current shell session.

## Method 3: Using Database URL

You can also generate types directly from a database connection string.

```bash
supabase gen types typescript \
  --db-url "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" \
  > src/lib/supabase/types.ts
```

## Method 4: Using Local Development Database

If you're running Supabase locally:

```bash
supabase gen types typescript --local > src/lib/supabase/types.ts
```

## Troubleshooting

### Error: "flag needs an argument: --project-id"

**Cause**: The `SUPABASE_PROJECT_REF` environment variable is not set.

**Solution**: 
- Use Method 1 (linked project) instead
- Or set the environment variable: `export SUPABASE_PROJECT_REF=your-project-ref`
- Or use Method 3 (database URL)

### Error: "project not linked"

**Cause**: Project hasn't been linked yet.

**Solution**: Run `npm run supabase:link` first, or use Method 2/3 instead.

### Error: "authentication required"

**Cause**: Not logged into Supabase CLI.

**Solution**: 
```bash
supabase login
```

### Types Not Updating

**Cause**: Types file might be cached or migrations not deployed.

**Solution**:
1. Ensure migrations are deployed to Supabase
2. Delete `src/lib/supabase/types.ts`
3. Regenerate types
4. Restart TypeScript server in your IDE

## Recommended Workflow

1. **First Time Setup:**
   ```bash
   # Link your project
   npm run supabase:link
   
   # Generate types
   npm run supabase:types
   ```

2. **After Schema Changes:**
   ```bash
   # Deploy migrations to Supabase
   # (via dashboard or CLI)
   
   # Regenerate types
   npm run supabase:types
   ```

3. **In CI/CD:**
   ```bash
   # Use project ID method with environment variable
   export SUPABASE_PROJECT_REF=${{ secrets.SUPABASE_PROJECT_REF }}
   npm run supabase:types:project
   ```

## Finding Your Project Reference

1. Go to your Supabase project dashboard
2. Look at the URL: `https://app.supabase.com/project/[PROJECT-REF]`
3. The `[PROJECT-REF]` is your project reference ID

## Notes

- Types are generated from the **deployed** database schema, not local migrations
- Always regenerate types after deploying schema changes
- The generated types file should be committed to version control
- Types include all tables, views, functions, and enums from your database

## Additional Resources

- [Supabase CLI Documentation](https://supabase.com/docs/reference/cli)
- [TypeScript Types Guide](https://supabase.com/docs/guides/api/generating-types)

