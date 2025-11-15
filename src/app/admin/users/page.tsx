
'use client';

import { useMemo } from 'react';
import { UsersClient } from './client';
import { UserColumn } from '@/types/admin-user';
import { useAllUsersForAdmin } from '@/hooks/use-users';
import { LoadingSpinner } from '@/components/loading-spinner';

export default function UsersPage() {
  const { data: adminUsers, isLoading, error } = useAllUsersForAdmin();

  const users = useMemo(() => {
    if (!adminUsers) return [];
    
    // Map to UserColumn format
    return adminUsers.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email || '',
      role: user.role,
      status: user.status,
      image: user.image || '',
      createdAt: new Date(user.createdAt),
      profile: user.profile ? {
        ...user.profile,
        birthday: user.profile.birthday || null,
      } : null,
      membership: user.membership ? {
        ...user.membership,
        startDate: new Date(user.membership.startDate),
        endDate: user.membership.endDate ? new Date(user.membership.endDate) : null,
      } : null,
    })) as UserColumn[];
  }, [adminUsers]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-lg text-red-600">Error loading users</p>
          <p className="text-sm text-gray-600 mt-2">
            {error instanceof Error ? error.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return <UsersClient data={users} />;
}
