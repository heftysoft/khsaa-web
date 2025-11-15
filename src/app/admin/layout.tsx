'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/hooks/use-session';
import { useProfile } from '@/hooks/use-profile';
import { Sidebar } from '@/components/admin/sidebar';
import { Header } from '@/components/common/header';
import { LoadingSpinner } from '@/components/loading-spinner';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, isLoading: sessionLoading } = useSession();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const router = useRouter();

  const isLoading = sessionLoading || profileLoading;

  useEffect(() => {
    if (!isLoading) {
      // Check if user is authenticated
      if (!session?.user) {
        router.push('/');
        return;
      }

      // Check if user is admin (case-insensitive check)
      if (!profile?.role || profile.role.toUpperCase() !== 'ADMIN') {
        router.push('/');
        return;
      }
    }
  }, [session, profile, isLoading, router]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // Don't render content if not authenticated or not admin
  // (redirect will happen in useEffect)
  if (!session?.user || !profile?.role || profile.role.toUpperCase() !== 'ADMIN') {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}
