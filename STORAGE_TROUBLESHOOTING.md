# Storage Troubleshooting Guide

## Common Issues and Solutions

### 1. 400 Bad Request when generating signed URLs

**Error:**
```
POST https://[project].supabase.co/storage/v1/object/sign/khsaa-private/users/.../file.jpg 400 (Bad Request)
```

**Possible Causes:**

#### A. File doesn't exist
- **Symptom**: The file path stored in the database doesn't match the actual file in storage
- **Solution**: 
  1. Check if the file was uploaded successfully
  2. Verify the path in the database matches the actual storage path
  3. Re-upload the file if necessary

#### B. RLS Policy doesn't allow SELECT
- **Symptom**: File exists but signed URL generation fails with 400
- **Solution**: Ensure you have a SELECT policy for the `khsaa-private` bucket:

```sql
-- Policy: Allow users to read own files
-- Operation: SELECT
-- Target Roles: authenticated
-- USING Expression:
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    name LIKE ('users/' || (auth.uid())::text || '/%')
  )
)
```

**Important**: Signed URLs require SELECT permission. Without this policy, you'll get a 400 error.

#### C. Path format mismatch
- **Symptom**: Path stored as `khsaa-private/users/...` but file is at `users/...`
- **Solution**: The code automatically extracts the correct path. If issues persist:
  1. Check what's stored in the database
  2. Verify the upload returned the correct path format

### 2. File upload succeeds but 404 when accessing

**Error:**
```
GET https://[project].supabase.co/storage/v1/object/public/khsaa-private/... 404 (Not Found)
```

**Cause**: Trying to access a private bucket file via the public endpoint

**Solution**: 
- Private bucket files must use signed URLs, not public URLs
- The `useDisplayableUrl` hook automatically handles this
- Ensure all image components use the hook or wrapper components

### 3. RLS Policy violation on upload

**Error:**
```
new row violates row-level security policy
```

**Solution**: Ensure you have an INSERT policy:

```sql
-- Policy: Allow authenticated users to upload
-- Operation: INSERT
-- Target Roles: authenticated
-- WITH CHECK Expression:
(
  (bucket_id = 'khsaa-private'::text) 
  AND 
  (
    name LIKE ('users/' || (auth.uid())::text || '/%')
  )
)
```

### 4. File path stored incorrectly

**Issue**: Path stored in database doesn't match actual storage path

**Check**:
1. What's stored in database: `SELECT photo, signature FROM profiles WHERE user_id = '...'`
2. What's in storage: Check Supabase Dashboard > Storage > khsaa-private

**Expected format in database**: `khsaa-private/users/{user_id}/avatar/file.jpg`

**Expected format in storage**: `users/{user_id}/avatar/file.jpg` (without bucket prefix)

### 5. Signed URL expires too quickly

**Issue**: Images stop loading after 1 hour

**Solution**: 
- Signed URLs expire after 1 hour by default
- The `useDisplayableUrl` hook automatically regenerates them
- For longer expiration, modify `getSignedUrl()` call to use longer `expiresIn` value

## Debugging Steps

1. **Check file exists in storage**:
   - Go to Supabase Dashboard > Storage > khsaa-private
   - Navigate to the expected path
   - Verify the file exists

2. **Check database path**:
   ```sql
   SELECT photo, signature FROM profiles WHERE user_id = 'your-user-id';
   ```

3. **Check RLS policies**:
   - Go to Supabase Dashboard > Storage > khsaa-private > Policies
   - Verify SELECT and INSERT policies exist
   - Check policy expressions match the format above

4. **Check browser console**:
   - Look for detailed error messages
   - Check network tab for actual request/response

5. **Verify upload succeeded**:
   - Check upload response
   - Verify path returned matches what's stored in database

## Quick Fix Checklist

- [ ] Bucket `khsaa-private` exists
- [ ] Bucket is set to **private** (not public)
- [ ] SELECT policy exists for authenticated users
- [ ] INSERT policy exists for authenticated users
- [ ] Policy expressions use correct path pattern
- [ ] File actually exists in storage at the expected path
- [ ] Path in database matches storage path (minus bucket prefix)
- [ ] All image components use `useDisplayableUrl` hook or wrapper components

