/**
 * Layout for admin membership tier edit page
 * Exports generateStaticParams for static export compatibility
 */

import { getMembershipTiers } from '@/lib/supabase/queries/memberships';

// For static export, generate params for "new" and existing tiers
// This must be in a server component (layout is server by default)
export async function generateStaticParams() {
  try {
    // Always include "new" for the create route
    const params = [{ id: 'new' }];
    
    // Try to fetch existing tiers to generate their params
    // If this fails (e.g., during build), we'll still have "new"
    try {
      const tiers = await getMembershipTiers();
      const tierParams = tiers.map((tier) => ({ id: tier.id }));
      params.push(...tierParams);
    } catch (error) {
      // If fetching fails (e.g., during build without DB access),
      // just return "new" - other pages will be generated on-demand
      console.warn('Could not fetch membership tiers for static params:', error);
    }
    
    return params;
  } catch (error) {
    // Fallback: at minimum, include "new"
    return [{ id: 'new' }];
  }
}

export default function MembershipTierEditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

