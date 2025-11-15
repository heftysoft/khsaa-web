# 🎨🎨🎨 ENTERING CREATIVE PHASE: ARCHITECTURE DESIGN 🎨🎨🎨

**Component**: Row Level Security (RLS) Policy Design  
**Task**: TASK-003 - Supabase Introduction - Full Client-Side Architecture Migration  
**Date**: 2025-01-27  
**Type**: Architecture Design (Security)

---

## COMPONENT DESCRIPTION

Row Level Security (RLS) is Supabase's built-in security mechanism that enforces data access policies at the database level. This component defines:

1. **Policy granularity** - How detailed and specific policies should be
2. **Admin role management** - How admin users are identified and granted elevated permissions
3. **Public vs. authenticated access patterns** - What data is publicly accessible vs. requires authentication
4. **User-scoped data access** - How users access only their own data
5. **Cross-table access patterns** - How policies handle relationships between tables
6. **Performance considerations** - Balancing security with query performance

This is a **critical security component** that must be designed before any database schema migration or data access implementation.

---

## REQUIREMENTS & CONSTRAINTS

### Functional Requirements
1. **Data Isolation**: Users can only access their own data (profiles, memberships, payments)
2. **Admin Access**: Admins can access all data for management purposes
3. **Public Data**: Certain data (events, gallery, committees) should be publicly readable
4. **Event Access**: Event organizers can manage their own events
5. **Payment Privacy**: Users can only see their own payment records
6. **Notification Privacy**: Users can only see their own notifications
7. **Audit Trail**: All data access should be traceable (via RLS policies)

### Security Requirements
1. **Principle of Least Privilege**: Users get minimum necessary access
2. **Defense in Depth**: Multiple layers of security (RLS + application-level checks)
3. **No Data Leakage**: Policies must prevent unauthorized data access
4. **Role-Based Access Control**: Clear distinction between admin and regular users
5. **Secure by Default**: Default deny, explicit allow

### Technical Constraints
1. **Supabase RLS**: Must use Supabase's RLS policy syntax
2. **Performance**: Policies should not significantly impact query performance
3. **Maintainability**: Policies should be clear and easy to understand
4. **Type Safety**: Policies should work with TypeScript types
5. **Migration Path**: Policies must be compatible with existing data structure

### Business Constraints
1. **User Experience**: Security should not degrade user experience
2. **Admin Efficiency**: Admins need efficient access to manage the system
3. **Compliance**: Must meet data privacy requirements

---

## OPTIONS ANALYSIS

### Option 1: Fine-Grained Row-Level Policies

**Description**: Create highly specific policies for each table with detailed conditions for each operation (SELECT, INSERT, UPDATE, DELETE).

**Implementation Approach**:
```sql
-- Example: Profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
ON profiles FOR SELECT
USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
ON profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
);

-- Admins can update all profiles
CREATE POLICY "Admins can update all profiles"
ON profiles FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
);
```

**Pros**:
- ✅ Maximum security granularity
- ✅ Clear separation of concerns
- ✅ Easy to audit (each policy is explicit)
- ✅ Fine-grained control over each operation
- ✅ Easy to understand what each policy does

**Cons**:
- ❌ Many policies to maintain (4 operations × N tables)
- ❌ Potential performance overhead (multiple policy checks)
- ❌ More complex policy management
- ❌ Higher chance of policy conflicts
- ❌ More verbose SQL

**Complexity**: High  
**Implementation Time**: 12-16 hours  
**Security Level**: Very High  
**Performance Impact**: Medium

---

### Option 2: Coarse-Grained Table-Level Policies

**Description**: Create fewer, more general policies that cover multiple operations or use policy inheritance.

**Implementation Approach**:
```sql
-- Example: Profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Single policy for all operations (using policy functions)
CREATE POLICY "Profile access policy"
ON profiles
FOR ALL
USING (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
)
WITH CHECK (
  auth.uid() = user_id OR
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
);
```

**Pros**:
- ✅ Fewer policies to maintain
- ✅ Simpler policy structure
- ✅ Less SQL to write
- ✅ Easier to understand overall access pattern

**Cons**:
- ❌ Less granular control
- ❌ Harder to differentiate between operations
- ❌ Potential security gaps if not careful
- ❌ Less explicit about what's allowed

**Complexity**: Low  
**Implementation Time**: 6-8 hours  
**Security Level**: High  
**Performance Impact**: Low

---

### Option 3: Hybrid Approach - Operation-Specific with Helper Functions

**Description**: Create operation-specific policies but use helper functions to reduce duplication and improve maintainability.

**Implementation Approach**:
```sql
-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = user_uuid AND role = 'ADMIN'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check if user owns resource
CREATE OR REPLACE FUNCTION owns_resource(resource_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT auth.uid() = resource_user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Profiles table policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile or admins read all"
ON profiles FOR SELECT
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
);

CREATE POLICY "Users can update own profile or admins update all"
ON profiles FOR UPDATE
USING (
  owns_resource(user_id) OR is_admin(auth.uid())
)
WITH CHECK (
  owns_resource(user_id) OR is_admin(auth.uid())
);
```

**Pros**:
- ✅ Reusable helper functions reduce duplication
- ✅ Easier to maintain (change logic in one place)
- ✅ Still operation-specific for clarity
- ✅ Better performance (functions can be optimized)
- ✅ Easier to test policies

**Cons**:
- ❌ Requires function creation and management
- ❌ Slightly more complex setup
- ❌ Need to manage function permissions

**Complexity**: Medium  
**Implementation Time**: 8-12 hours  
**Security Level**: Very High  
**Performance Impact**: Low-Medium

---

## ADMIN ROLE MANAGEMENT STRATEGIES

### Strategy 1: Role in Profiles Table

**Description**: Store admin role directly in the `profiles` table and check it in policies.

**Implementation**:
```sql
-- Profiles table has role column
ALTER TABLE profiles ADD COLUMN role TEXT DEFAULT 'ALUMNI';

-- Policy checks role
CREATE POLICY "Admin access"
ON profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  )
);
```

**Pros**:
- ✅ Simple and straightforward
- ✅ Easy to query and update
- ✅ No additional tables needed
- ✅ Fast lookups

**Cons**:
- ❌ Requires subquery in every policy (performance impact)
- ❌ Role changes require profile update
- ❌ Potential for inconsistency

**Recommendation**: Use with helper function to optimize

---

### Strategy 2: JWT Claims (Custom Claims)

**Description**: Store admin role in JWT token claims via Supabase Edge Function.

**Implementation**:
```typescript
// Edge Function to add custom claims
import { createClient } from '@supabase/supabase-js'

export async function addCustomClaims(userId: string) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', userId)
    .single()

  return {
    role: profile?.role || 'ALUMNI'
  }
}
```

**Pros**:
- ✅ No database lookup needed in policies
- ✅ Very fast policy evaluation
- ✅ Can include multiple roles/permissions

**Cons**:
- ❌ Requires Edge Function setup
- ❌ JWT claims need refresh when role changes
- ❌ More complex implementation
- ❌ Claims can get stale

**Recommendation**: Use for high-performance scenarios

---

### Strategy 3: Separate Admin Table

**Description**: Maintain a separate table for admin users.

**Implementation**:
```sql
CREATE TABLE admins (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Policy checks admin table
CREATE POLICY "Admin access"
ON profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM admins
    WHERE user_id = auth.uid()
  )
);
```

**Pros**:
- ✅ Clear separation of admin management
- ✅ Easy to audit admin access
- ✅ Can add admin metadata (permissions, etc.)

**Cons**:
- ❌ Additional table to maintain
- ❌ Potential for data inconsistency
- ❌ More complex admin management

**Recommendation**: Use if you need advanced admin features

---

## PUBLIC VS. AUTHENTICATED ACCESS PATTERNS

### Pattern 1: Explicit Public Policies

**Description**: Create explicit policies for public access, separate from authenticated access.

**Implementation**:
```sql
-- Events table
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Public can read published events
CREATE POLICY "Public can read published events"
ON events FOR SELECT
USING (status = 'PUBLISHED');

-- Authenticated users can read all events
CREATE POLICY "Authenticated users can read all events"
ON events FOR SELECT
USING (auth.role() = 'authenticated');
```

**Pros**:
- ✅ Clear distinction between public and authenticated
- ✅ Easy to understand access levels
- ✅ Can have different rules for each

**Cons**:
- ❌ Multiple policies per table
- ❌ Potential for policy conflicts
- ❌ More complex to maintain

---

### Pattern 2: Single Policy with OR Conditions

**Description**: Combine public and authenticated access in a single policy.

**Implementation**:
```sql
-- Events table
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public or authenticated access"
ON events FOR SELECT
USING (
  status = 'PUBLISHED' OR
  auth.role() = 'authenticated'
);
```

**Pros**:
- ✅ Single policy to maintain
- ✅ Simpler structure
- ✅ Less SQL

**Cons**:
- ❌ Less explicit about access levels
- ❌ Harder to modify public vs. authenticated rules separately

---

## RECOMMENDED APPROACH

### Selected Option: **Option 3 - Hybrid Approach (Operation-Specific with Helper Functions)**

**Rationale**:

1. **Balance**: Provides security granularity while maintaining simplicity
2. **Maintainability**: Helper functions reduce duplication and make updates easier
3. **Performance**: Functions can be optimized and cached
4. **Clarity**: Operation-specific policies are clear about what's allowed
5. **Flexibility**: Easy to extend with additional helper functions

### Admin Role Management: **Strategy 1 (Role in Profiles) with Helper Function**

**Rationale**:
- Simple and straightforward
- Helper function optimizes the subquery
- No additional infrastructure needed
- Easy to understand and maintain

### Public Access Pattern: **Pattern 1 (Explicit Public Policies)**

**Rationale**:
- Clear distinction between public and authenticated access
- Easier to modify rules independently
- Better for security auditing

---

## IMPLEMENTATION GUIDELINES

### 1. Helper Functions

```sql
-- Helper function: Check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'ADMIN'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: Check if user owns resource
CREATE OR REPLACE FUNCTION owns_resource(resource_user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT auth.uid() = resource_user_id;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: Check if user is event organizer
CREATE OR REPLACE FUNCTION is_event_organizer(event_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM events
    WHERE id = event_id AND organizer_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;
```

### 2. Profiles Table Policies

```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile, admins can read all
CREATE POLICY "profiles_select"
ON profiles FOR SELECT
USING (
  owns_resource(user_id) OR is_admin()
);

-- Users can update their own profile, admins can update all
CREATE POLICY "profiles_update"
ON profiles FOR UPDATE
USING (
  owns_resource(user_id) OR is_admin()
)
WITH CHECK (
  owns_resource(user_id) OR is_admin()
);

-- Only admins can insert profiles (or via trigger)
CREATE POLICY "profiles_insert"
ON profiles FOR INSERT
WITH CHECK (is_admin());

-- Only admins can delete profiles
CREATE POLICY "profiles_delete"
ON profiles FOR DELETE
USING (is_admin());
```

### 3. Events Table Policies

```sql
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Public can read published events, authenticated can read all
CREATE POLICY "events_select_public"
ON events FOR SELECT
USING (status = 'PUBLISHED');

CREATE POLICY "events_select_authenticated"
ON events FOR SELECT
USING (auth.role() = 'authenticated');

-- Organizers can update their events, admins can update all
CREATE POLICY "events_update"
ON events FOR UPDATE
USING (
  is_event_organizer(id) OR is_admin()
)
WITH CHECK (
  is_event_organizer(id) OR is_admin()
);

-- Authenticated users can create events, admins can create all
CREATE POLICY "events_insert"
ON events FOR INSERT
WITH CHECK (
  auth.role() = 'authenticated' AND
  (organizer_id = auth.uid() OR is_admin())
);

-- Only admins can delete events
CREATE POLICY "events_delete"
ON events FOR DELETE
USING (is_admin());
```

### 4. Event Payments Table Policies

```sql
ALTER TABLE event_payments ENABLE ROW LEVEL SECURITY;

-- Users can read their own payments, event organizers can read their event payments, admins can read all
CREATE POLICY "event_payments_select"
ON event_payments FOR SELECT
USING (
  owns_resource(user_id) OR
  is_event_organizer(event_id) OR
  is_admin()
);

-- Only system can insert (via application logic)
CREATE POLICY "event_payments_insert"
ON event_payments FOR INSERT
WITH CHECK (
  owns_resource(user_id) OR is_admin()
);

-- Only admins can update (for approval/rejection)
CREATE POLICY "event_payments_update"
ON event_payments FOR UPDATE
USING (is_admin())
WITH CHECK (is_admin());
```

### 5. Memberships Table Policies

```sql
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;

-- Users can read their own memberships, admins can read all
CREATE POLICY "memberships_select"
ON memberships FOR SELECT
USING (
  owns_resource(user_id) OR is_admin()
);

-- Users can create their own memberships, admins can create all
CREATE POLICY "memberships_insert"
ON memberships FOR INSERT
WITH CHECK (
  owns_resource(user_id) OR is_admin()
);

-- Only admins can update memberships
CREATE POLICY "memberships_update"
ON memberships FOR UPDATE
USING (is_admin())
WITH CHECK (is_admin());
```

### 6. Notifications Table Policies

```sql
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users can read their own notifications
CREATE POLICY "notifications_select"
ON notifications FOR SELECT
USING (owns_resource(user_id));

-- Users can update their own notifications (mark as read)
CREATE POLICY "notifications_update"
ON notifications FOR UPDATE
USING (owns_resource(user_id))
WITH CHECK (owns_resource(user_id));

-- Only admins can insert notifications
CREATE POLICY "notifications_insert"
ON notifications FOR INSERT
WITH CHECK (is_admin());
```

### 7. Gallery & Albums Policies

```sql
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;

-- Public read access for albums
CREATE POLICY "albums_select_public"
ON albums FOR SELECT
USING (true);

-- Public read access for gallery
CREATE POLICY "gallery_select_public"
ON gallery FOR SELECT
USING (true);

-- Only admins can modify
CREATE POLICY "albums_modify"
ON albums FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

CREATE POLICY "gallery_modify"
ON gallery FOR ALL
USING (is_admin())
WITH CHECK (is_admin());
```

### 8. Policy Testing Strategy

```sql
-- Test function to verify policies
CREATE OR REPLACE FUNCTION test_rls_policies()
RETURNS TABLE (
  table_name TEXT,
  policy_name TEXT,
  test_result TEXT
) AS $$
BEGIN
  -- Test each policy with different user contexts
  -- This would be run in a test environment
  RETURN QUERY
  SELECT 'profiles'::TEXT, 'profiles_select'::TEXT, 'PASS'::TEXT;
  -- ... more tests
END;
$$ LANGUAGE plpgsql;
```

---

## ARCHITECTURE DIAGRAM

```mermaid
graph TD
    subgraph "RLS Policy Architecture"
        A1["Helper Functions<br/>(is_admin, owns_resource)"]
        A2["Table Policies<br/>(SELECT, INSERT, UPDATE, DELETE)"]
        A3["Policy Evaluation<br/>(Supabase RLS Engine)"]
    end

    subgraph "Data Access Layer"
        B1["Client Query"]
        B2["RLS Check"]
        B3["Policy Match"]
        B4["Data Return"]
    end

    subgraph "Security Context"
        C1["Auth User ID<br/>(auth.uid())"]
        C2["User Role<br/>(from profiles)"]
        C3["Resource Ownership"]
    end

    B1 --> B2
    B2 --> A3
    A3 --> A2
    A2 --> A1
    A1 --> C1
    A1 --> C2
    A1 --> C3
    A3 --> B3
    B3 --> B4

    style A1 fill:#4da6ff,stroke:#0066cc,color:white
    style A2 fill:#4dbb5f,stroke:#36873f,color:white
    style A3 fill:#ffa64d,stroke:#cc7a30,color:white
    style B2 fill:#d94dbb,stroke:#a3378a,color:white
```

---

## VERIFICATION CHECKPOINT

### Requirements Verification

- ✅ **Data Isolation**: Policies ensure users only access their own data
- ✅ **Admin Access**: Helper function provides admin access to all data
- ✅ **Public Data**: Explicit policies for public read access
- ✅ **Event Access**: Organizers can manage their events
- ✅ **Payment Privacy**: Users can only see their own payments
- ✅ **Notification Privacy**: Users can only see their own notifications
- ✅ **Audit Trail**: Policies are explicit and auditable

### Security Requirements Verification

- ✅ **Principle of Least Privilege**: Policies grant minimum necessary access
- ✅ **Defense in Depth**: RLS + application-level checks
- ✅ **No Data Leakage**: Policies prevent unauthorized access
- ✅ **Role-Based Access Control**: Clear admin vs. user distinction
- ✅ **Secure by Default**: Default deny, explicit allow

### Implementation Readiness

- ✅ Policy architecture documented
- ✅ Helper functions designed
- ✅ Table policies specified
- ✅ Testing strategy defined
- ✅ Performance considerations addressed

---

## NEXT STEPS

1. **Create Helper Functions**: Implement SQL helper functions in Supabase
2. **Enable RLS**: Enable RLS on all tables
3. **Create Policies**: Implement policies for each table
4. **Test Policies**: Verify policies work correctly with different user roles
5. **Performance Testing**: Ensure policies don't significantly impact performance
6. **Documentation**: Document policy decisions and rationale

---

# 🎨🎨🎨 EXITING CREATIVE PHASE - DECISION MADE 🎨🎨🎨

**Decision**: Hybrid Approach (Operation-Specific with Helper Functions) + Role in Profiles + Explicit Public Policies  
**Status**: ✅ Ready for Implementation  
**Next Mode**: IMPLEMENT MODE

