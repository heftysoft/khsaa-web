/**
 * Authentication hooks using Supabase
 * 
 * These hooks replace NextAuth hooks and provide similar functionality
 */

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "./use-session";
import { useUser } from "./use-user";
import { getUserProfile } from "@/lib/supabase/queries/users";
import { useState } from "react";

/**
 * Hook to require authentication
 * 
 * Redirects to login if user is not authenticated
 * 
 * @returns Session and loading state
 */
export function useRequireAuth() {
  const { session, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!session) {
      router.push("/login");
    }
  }, [session, loading, router]);

  return { session, loading };
}

/**
 * Hook to require admin role
 * 
 * Redirects to home if user is not an admin
 * 
 * @returns Session, loading state, and profile
 */
export function useRequireAdmin() {
  const { session, loading } = useSession();
  const { user } = useUser();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (loading || !user) {
      if (!loading && !user) {
        router.push("/");
      }
      return;
    }

    // Fetch user profile to check role
    getUserProfile(user.id)
      .then((profile) => {
        setProfile(profile);
        setProfileLoading(false);

        if (!profile || profile.role !== "ADMIN") {
          router.push("/");
        }
      })
      .catch(() => {
        setProfileLoading(false);
        router.push("/");
      });
  }, [session, loading, user, router]);

  return { 
    session, 
    loading: loading || profileLoading,
    profile 
  };
}