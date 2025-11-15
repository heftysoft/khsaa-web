'use client';

import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/use-session';
import { usePathname, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/loading-spinner';
import { getUserProfile } from '@/lib/supabase/queries/users';

export default function AuthGuardProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, loading } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isProfilePage = pathname.startsWith('/dashboard/profile');
  const isDashboardPage = pathname.startsWith('/dashboard');

  // Fetch user profile when session is available
  useEffect(() => {
    if (loading || !session?.user) {
      setProfile(null);
      return;
    }

    setProfileLoading(true);
    getUserProfile(session.user.id)
      .then((userProfile) => {
        setProfile(userProfile);
        setProfileLoading(false);
      })
      .catch(() => {
        setProfileLoading(false);
      });
  }, [session, loading]);

  useEffect(() => {
    if (loading || profileLoading) return;

    if (isAuthPage && session) {
      router.push('/dashboard');
      return;
    }

    if (!session && isDashboardPage) {
      router.push('/login');
      return;
    }

    // Check if user is verified (status from profile)
    if (profile && profile.status !== 'VERIFIED' && isDashboardPage && !isProfilePage) {
      router.push('/dashboard/profile');
      return;
    }
  }, [session, loading, profileLoading, profile, pathname, router, isAuthPage, isDashboardPage, isProfilePage]);

  if (loading || profileLoading) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}