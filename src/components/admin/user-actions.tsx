'use client';

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserDetailsDialog } from './user-details-dialog';
import { UserColumn } from '@/types/admin-user';
import { 
  useVerifyUser, 
  useRejectUser, 
  useDeleteUser,
  useUpdateUserMembershipStatus 
} from '@/hooks/use-users';

interface UserActionsProps {
  user: UserColumn;
}

export function UserActions({ user }: UserActionsProps) {
  const [open, setOpen] = useState(false);
  const verifyUser = useVerifyUser();
  const rejectUser = useRejectUser();
  const deleteUser = useDeleteUser();
  const updateMembershipStatus = useUpdateUserMembershipStatus();
  
  const loading = verifyUser.isPending || rejectUser.isPending || deleteUser.isPending || updateMembershipStatus.isPending;

  const handleVerify = async () => {
    try {
      await verifyUser.mutateAsync(user.id);
      toast.success('Success', {
        description: 'User verified successfully',
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to verify user',
      });
    }
  };

  const handleReject = async () => {
    try {
      await rejectUser.mutateAsync({ userId: user.id });
      toast.success('Success', {
        description: 'User rejected successfully',
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to reject user',
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await deleteUser.mutateAsync(user.id);
      toast.success('Success', {
        description: 'User deleted successfully',
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to delete user',
      });
    }
  };
  
  const handleUpdateUserSubscription = async (action: 'ACTIVATE' | 'CANCEL' | 'PENDING') => {
    try {
      await updateMembershipStatus.mutateAsync({
        userId: user.id,
        status: action === 'ACTIVATE' ? 'ACTIVE' : action === 'CANCEL' ? 'CANCELLED' : 'PENDING',
      });

      toast.success('Success', {
        description: 'User subscription updated successfully',
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Error updating user subscription',
      });
    }
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setOpen(true)}>
            View Details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {user.status === 'PENDING' && (
            <>
              <DropdownMenuItem onClick={handleVerify} disabled={loading}>
                Verify User
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleReject} disabled={loading}>
                Reject User
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuItem
            onClick={() => handleUpdateUserSubscription("ACTIVATE")}
            disabled={loading}
            className="text-green-600"
          >
            Activate User Subscription
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleUpdateUserSubscription("PENDING")}
            disabled={loading}
            className="text-yellow-600"
          >
            Revert User Subscription
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleUpdateUserSubscription("CANCEL")}
            disabled={loading}
            className="text-red-600"
          >
            Cancel User Subscription
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleDelete}
            disabled={loading}
            className="text-red-600"
          >
            Delete User
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UserDetailsDialog
        user={user}
        open={open}
        setOpen={setOpen}
      />
    </>
  );
}