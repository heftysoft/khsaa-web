-- KHSAA Row Level Security (RLS) Policies
-- Based on creative phase decision: Hybrid approach - Operation-specific with helper functions

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to check if current user is an admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = user_uuid AND role = 'ADMIN'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Function to check if current user owns a resource
CREATE OR REPLACE FUNCTION owns_resource(resource_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT auth.uid() = resource_user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Function to check if current user is event organizer
CREATE OR REPLACE FUNCTION is_event_organizer(event_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM events
    WHERE id = event_uuid AND organizer_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE committees ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_info ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================

-- Users can read their own profile or admins can read all
CREATE POLICY "Users can read own profile or admins read all"
ON profiles FOR SELECT
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Public can read verified profiles (for alumni directory)
CREATE POLICY "Public can read verified profiles"
ON profiles FOR SELECT
TO public
USING (status = 'VERIFIED');

-- Users can update their own profile or admins can update all
CREATE POLICY "Users can update own profile or admins update all"
ON profiles FOR UPDATE
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
)
WITH CHECK (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Only admins can insert profiles (profiles are auto-created via trigger)
CREATE POLICY "Only admins can insert profiles"
ON profiles FOR INSERT
WITH CHECK (is_admin(auth.uid()));

-- Only admins can delete profiles
CREATE POLICY "Only admins can delete profiles"
ON profiles FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- EVENTS POLICIES
-- ============================================================================

-- Public can read published events (all events are public for now)
CREATE POLICY "Public can read events"
ON events FOR SELECT
USING (true);

-- Organizers can update their own events or admins can update all
CREATE POLICY "Organizers can update own events or admins update all"
ON events FOR UPDATE
USING (
  is_event_organizer(id) OR is_admin(auth.uid())
)
WITH CHECK (
  is_event_organizer(id) OR is_admin(auth.uid())
);

-- Organizers can insert events or admins can insert all
CREATE POLICY "Organizers and admins can insert events"
ON events FOR INSERT
WITH CHECK (
  organizer_id = auth.uid() OR is_admin(auth.uid())
);

-- Only admins can delete events
CREATE POLICY "Only admins can delete events"
ON events FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- EVENT ATTENDEES POLICIES
-- ============================================================================

-- Users can read attendees for events they're attending or organizing
-- Admins can read all
CREATE POLICY "Users can read event attendees"
ON event_attendees FOR SELECT
USING (
  user_id = auth.uid() OR
  is_event_organizer(event_id) OR
  is_admin(auth.uid())
);

-- Users can insert themselves as attendees
-- Event organizers and admins can insert any user
CREATE POLICY "Users can join events or organizers/admins can add attendees"
ON event_attendees FOR INSERT
WITH CHECK (
  user_id = auth.uid() OR
  is_event_organizer(event_id) OR
  is_admin(auth.uid())
);

-- Users can remove themselves from events
-- Event organizers and admins can remove any attendee
CREATE POLICY "Users can leave events or organizers/admins can remove attendees"
ON event_attendees FOR DELETE
USING (
  user_id = auth.uid() OR
  is_event_organizer(event_id) OR
  is_admin(auth.uid())
);

-- ============================================================================
-- EVENT PAYMENTS POLICIES
-- ============================================================================

-- Users can read their own payments
-- Event organizers can read payments for their events
-- Admins can read all payments
CREATE POLICY "Users can read own payments or organizers/admins read all"
ON event_payments FOR SELECT
USING (
  owns_resource(user_id) OR
  is_event_organizer(event_id) OR
  is_admin(auth.uid())
);

-- Users can insert their own payments
-- Admins can insert any payment
CREATE POLICY "Users can create own payments or admins create all"
ON event_payments FOR INSERT
WITH CHECK (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Only admins can update payments (for approval/rejection)
CREATE POLICY "Only admins can update payments"
ON event_payments FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Only admins can delete payments
CREATE POLICY "Only admins can delete payments"
ON event_payments FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- MEMBERSHIP TIERS POLICIES
-- ============================================================================

-- Public can read membership tiers
CREATE POLICY "Public can read membership tiers"
ON membership_tiers FOR SELECT
USING (true);

-- Only admins can manage membership tiers
CREATE POLICY "Only admins can insert membership tiers"
ON membership_tiers FOR INSERT
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update membership tiers"
ON membership_tiers FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete membership tiers"
ON membership_tiers FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- MEMBERSHIPS POLICIES
-- ============================================================================

-- Users can read their own memberships
-- Admins can read all memberships
CREATE POLICY "Users can read own memberships or admins read all"
ON memberships FOR SELECT
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Users can insert their own memberships
-- Admins can insert any membership
CREATE POLICY "Users can create own memberships or admins create all"
ON memberships FOR INSERT
WITH CHECK (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Users can update their own memberships (for cancellation)
-- Admins can update all memberships
CREATE POLICY "Users can update own memberships or admins update all"
ON memberships FOR UPDATE
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
)
WITH CHECK (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Only admins can delete memberships
CREATE POLICY "Only admins can delete memberships"
ON memberships FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- NOTIFICATIONS POLICIES
-- ============================================================================

-- Users can read their own notifications
-- Admins can read all notifications
CREATE POLICY "Users can read own notifications or admins read all"
ON notifications FOR SELECT
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Only admins can create notifications
CREATE POLICY "Only admins can create notifications"
ON notifications FOR INSERT
WITH CHECK (is_admin(auth.uid()));

-- Users can update their own notifications (mark as read)
-- Admins can update all notifications
CREATE POLICY "Users can update own notifications or admins update all"
ON notifications FOR UPDATE
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
)
WITH CHECK (
  owns_resource(user_id) OR is_admin(auth.uid())
);

-- Only admins can delete notifications
CREATE POLICY "Only admins can delete notifications"
ON notifications FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- COMMITTEES POLICIES
-- ============================================================================

-- Public can read committees
CREATE POLICY "Public can read committees"
ON committees FOR SELECT
USING (true);

-- Only admins can manage committees
CREATE POLICY "Only admins can insert committees"
ON committees FOR INSERT
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update committees"
ON committees FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete committees"
ON committees FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- ALBUMS POLICIES
-- ============================================================================

-- Public can read albums
CREATE POLICY "Public can read albums"
ON albums FOR SELECT
USING (true);

-- Only admins can manage albums
CREATE POLICY "Only admins can insert albums"
ON albums FOR INSERT
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update albums"
ON albums FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete albums"
ON albums FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- GALLERY POLICIES
-- ============================================================================

-- Public can read gallery items
CREATE POLICY "Public can read gallery items"
ON gallery FOR SELECT
USING (true);

-- Only admins can manage gallery items
CREATE POLICY "Only admins can insert gallery items"
ON gallery FOR INSERT
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can update gallery items"
ON gallery FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Only admins can delete gallery items"
ON gallery FOR DELETE
USING (is_admin(auth.uid()));

-- ============================================================================
-- PAYMENT INFO POLICIES
-- ============================================================================

-- Public can read payment info
CREATE POLICY "Public can read payment info"
ON payment_info FOR SELECT
USING (true);

-- Only admins can update payment info
CREATE POLICY "Only admins can update payment info"
ON payment_info FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- Only admins can insert payment info
CREATE POLICY "Only admins can insert payment info"
ON payment_info FOR INSERT
WITH CHECK (is_admin(auth.uid()));

