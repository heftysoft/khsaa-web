-- ============================================================================
-- STORAGE BUCKET POLICIES
-- ============================================================================
-- 
-- These policies control access to Supabase Storage buckets.
-- They need to be configured in Supabase Dashboard > Storage > Policies
-- or can be applied via SQL if your Supabase instance supports it.
--
-- Note: Storage policies are different from database RLS policies.
-- They use a different syntax and are managed separately.
--
-- ============================================================================
-- BUCKET: khsaa-public (Public bucket for public-facing content)
-- ============================================================================

-- Policy: Allow admins to upload files to public bucket
-- This allows administrators to upload event photos, gallery images, and committee photos
CREATE POLICY "Admins can upload to public bucket"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'khsaa-public' AND
  (
    -- Allow admins to upload to any folder
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  )
);

-- Policy: Allow admins to update files in public bucket
CREATE POLICY "Admins can update public bucket files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'khsaa-public' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
);

-- Policy: Allow admins to delete files from public bucket
CREATE POLICY "Admins can delete public bucket files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'khsaa-public' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
);

-- Policy: Allow public read access to public bucket
CREATE POLICY "Public can read public bucket files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'khsaa-public');

-- ============================================================================
-- BUCKET: khsaa-private (Private bucket for user-specific content)
-- ============================================================================

-- Policy: Allow users to upload their own files to private bucket
-- Path structure: users/{user_id}/avatar/file.jpg
CREATE POLICY "Users can upload own files to private bucket"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'khsaa-private' AND
  (
    -- Users can upload to their own folder
    (storage.foldername(name))[1] = (auth.uid())::text
    OR
    -- Admins can upload to any folder
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  )
);

-- Policy: Allow users to read their own files or admins to read all
CREATE POLICY "Users can read own files or admins read all from private bucket"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'khsaa-private' AND
  (
    -- Users can read their own files
    (storage.foldername(name))[1] = (auth.uid())::text
    OR
    -- Admins can read all files
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  )
);

-- Policy: Allow users to update their own files or admins to update all
CREATE POLICY "Users can update own files or admins update all in private bucket"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'khsaa-private' AND
  (
    (storage.foldername(name))[1] = (auth.uid())::text
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  )
)
WITH CHECK (
  bucket_id = 'khsaa-private' AND
  (
    (storage.foldername(name))[1] = (auth.uid())::text
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  )
);

-- Policy: Allow users to delete their own files or admins to delete all
CREATE POLICY "Users can delete own files or admins delete all from private bucket"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'khsaa-private' AND
  (
    (storage.foldername(name))[1] = (auth.uid())::text
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid() AND role = 'ADMIN'
    )
  )
);

-- ============================================================================
-- NOTES
-- ============================================================================
--
-- 1. These policies use the `is_admin()` function pattern, but since storage
--    policies can't directly call database functions, we use EXISTS subqueries
--    to check the profiles table.
--
-- 2. For the public bucket, admins have full control (INSERT, UPDATE, DELETE)
--    and public has read access (SELECT).
--
-- 3. For the private bucket, users can manage files in their own folder
--    (path starts with their user_id), and admins can manage all files.
--
-- 4. The path structure for committee photos is:
--    - Public bucket: committee/{memberId}/{filename}
--    - This doesn't match user_id, so only admins can upload (which is correct)
--
-- 5. If you get 403 errors, check:
--    - Bucket exists and is named correctly (khsaa-public, khsaa-private)
--    - Policies are applied to the correct bucket
--    - User has ADMIN role in profiles table
--    - User is authenticated (has valid session)
--
-- ============================================================================

