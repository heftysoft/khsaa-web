# Supabase Storage RLS Policies

This document provides the correct RLS policy expressions for the storage buckets.

## khsaa-private Bucket Policies

### Policy 1: Allow Authenticated Users to Upload to Their Own Folder

**Policy Name:** `Allow authenticated users to upload`

**Target Roles:** `authenticated`

**Allowed Operation:** `INSERT`

**WITH CHECK Expression:**
```sql
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    (storage.foldername(name))[1] = (auth.uid())::text
  )
)
```

**Explanation:**
- `bucket_id = 'khsaa-private'` - Ensures the policy only applies to the private bucket
- `(storage.foldername(name))[1]` - Gets the second folder in the path (index 1, 0-indexed)
- For path `users/{user_id}/signature/file.jpg`:
  - `[0]` = `'users'`
  - `[1]` = `'{user_id}'` (must match auth.uid())
  - `[2]` = `'signature'`

**Path Structure Required:**
- `users/{auth.uid()}/signature/{filename}` - For signatures
- `users/{auth.uid()}/avatar/{filename}` - For avatars
- `payments/{auth.uid()}/{payment_id}/{filename}` - For payment proofs

### Policy 2: Allow Users to Read Their Own Files (Required for Signed URLs)

**Policy Name:** `Allow users to read own files`

**Target Roles:** `authenticated`

**Allowed Operation:** `SELECT`

**USING Expression:**
```sql
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    name LIKE ('users/' || (auth.uid())::text || '/%')
  )
)
```

**Important Notes:**
- This policy is REQUIRED for generating signed URLs
- Signed URLs require SELECT permission on the file
- The policy uses `LIKE` pattern matching which is more reliable than `foldername()`
- This allows users to read (and generate signed URLs for) files in their own folder: `users/{auth.uid()}/...`

### Policy 3: Allow Admins Full Access

**Policy Name:** `Allow admins full access`

**Target Roles:** `service_role` (or create a custom admin role)

**Allowed Operations:** `SELECT`, `INSERT`, `UPDATE`, `DELETE`

**USING Expression (for SELECT):**
```sql
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE user_id = auth.uid() 
      AND role = 'ADMIN'
    )
  )
)
```

**WITH CHECK Expression (for INSERT/UPDATE):**
```sql
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE user_id = auth.uid() 
      AND role = 'ADMIN'
    )
  )
)
```

## khsaa-public Bucket Policies

### Policy 1: Allow Public Read Access

**Policy Name:** `Allow public read access`

**Target Roles:** `anon`, `authenticated`

**Allowed Operation:** `SELECT`

**USING Expression:**
```sql
(bucket_id = 'khsaa-public'::text)
```

### Policy 2: Allow Authenticated Users to Upload

**Policy Name:** `Allow authenticated users to upload`

**Target Roles:** `authenticated`

**Allowed Operation:** `INSERT`

**WITH CHECK Expression:**
```sql
(bucket_id = 'khsaa-public'::text)
```

### Policy 3: Allow Admins Full Access

**Policy Name:** `Allow admins full access`

**Target Roles:** `service_role` (or custom admin role)

**Allowed Operations:** `SELECT`, `INSERT`, `UPDATE`, `DELETE`

**USING/WITH CHECK Expression:**
```sql
(
  (bucket_id = 'khsaa-public'::text) 
  AND 
  (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE user_id = auth.uid() 
      AND role = 'ADMIN'
    )
  )
)
```

## Troubleshooting

### Error: "new row violates row-level security policy"

**Common Causes:**
1. **User ID mismatch**: The user ID in the path doesn't match `auth.uid()`
   - **Fix**: Ensure the upload function uses `supabase.auth.getUser()` to get the current user's ID
   
2. **Path structure incorrect**: The path doesn't follow the expected structure
   - **Expected**: `users/{auth.uid()}/signature/file.jpg`
   - **Fix**: Check that `generateFilePath()` creates paths with the user ID as the second folder

3. **Policy expression incorrect**: The policy might not be checking the right folder index
   - **Fix**: Verify that `(storage.foldername(name))[1]` matches the user ID folder position

4. **Policy not applied to INSERT**: The policy might only have USING clause, not WITH CHECK
   - **Fix**: For INSERT operations, you need a WITH CHECK expression

### Testing the Policy

To test if your policy works:

1. **Check the path structure:**
   ```javascript
   const path = 'users/f25faacb-3361-4cc5-981c-307671d6bc1c/signature/file.jpg'
   const folders = path.split('/')
   console.log('User ID folder:', folders[1]) // Should match auth.uid()
   ```

2. **Verify auth.uid() matches:**
   ```javascript
   const { data: { user } } = await supabase.auth.getUser()
   console.log('Current user ID:', user.id)
   console.log('Path user ID:', path.split('/')[1])
   console.log('Match:', user.id === path.split('/')[1])
   ```

3. **Check policy in Supabase Dashboard:**
   - Go to Storage → khsaa-private → Policies
   - Verify the WITH CHECK expression matches the one above
   - Ensure the policy is enabled

## Alternative Policy Expression (if the above doesn't work)

If `storage.foldername(name)[1]` doesn't work as expected, try this alternative:

```sql
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    name LIKE ('users/' || (auth.uid())::text || '/%')
  )
)
```

This checks if the path name starts with `users/{auth.uid()}/`.

