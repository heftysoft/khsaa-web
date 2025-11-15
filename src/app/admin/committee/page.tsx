'use client';

import { useState, useRef } from 'react';
import type React from 'react';
import { ImageWithUrl } from '@/components/ui/image-with-url';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, Trash2, Edit2 } from 'lucide-react';
import {
  useCommittees,
  useCreateCommittee,
  useUpdateCommittee,
  useDeleteCommittee,
  type CommitteeMember,
} from '@/hooks/use-committees';
import { uploadCommitteePhoto } from '@/lib/api/upload-helpers';
import { useSession } from '@/hooks/use-session';
import { supabase } from '@/lib/supabase/client';

export default function CommitteePage() {
  const [image, setImage] = useState<File | null>(null);
  const [editingMember, setEditingMember] = useState<CommitteeMember | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const { session, loading: sessionLoading } = useSession();
  const formRef = useRef<HTMLFormElement>(null);
  const editFormRef = useRef<HTMLFormElement>(null);

  // React Query hooks
  const { data: members = [], isLoading: isLoadingMembers } = useCommittees();
  const createMutation = useCreateCommittee();
  const updateMutation = useUpdateCommittee();
  const deleteMutation = useDeleteCommittee();

  // Combined loading states
  const isCreating = createMutation.isPending || isUploading;
  const isUpdating = updateMutation.isPending || isUploading;
  const isDeleting = deleteMutation.isPending;
  const isProcessing = isCreating || isUpdating || isDeleting;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Verify session is available
    if (sessionLoading) {
      toast.error('Error', {
        description: 'Please wait for authentication to complete',
      });
      return;
    }

    if (!session) {
      toast.error('Error', {
        description: 'You must be logged in to create committee members',
      });
      return;
    }

    // Ensure Supabase client has the current session
    const { data: { session: currentSession } } = await supabase.auth.getSession();
    if (!currentSession) {
      toast.error('Error', {
        description: 'Session expired. Please log in again',
      });
      return;
    }

    // Get form element from ref or event
    const form = formRef.current || e.currentTarget;
    if (!form || !(form instanceof HTMLFormElement)) {
      toast.error('Error', {
        description: 'Form element not found',
      });
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      const formData = new FormData(form);
      let imageUrl = '';

      // Upload image first if provided
      if (image) {
        // Generate temporary ID for new member upload
        const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        
        // Show upload progress
        setUploadProgress(30);
        imageUrl = await uploadCommitteePhoto(image, tempId);
        setUploadProgress(70);
      } else {
        toast.error('Error', {
          description: 'Image is required',
        });
        setIsUploading(false);
        setUploadProgress(0);
        return;
      }

      // Create committee member
      await createMutation.mutateAsync({
        name: formData.get('name') as string,
        designation: formData.get('designation') as string,
        order: parseInt(formData.get('order') as string),
        image: imageUrl,
      });

      setUploadProgress(100);
      
      toast.success('Success', {
        description: 'Committee member added successfully',
      });
      form.reset();
      setImage(null);
      setUploadProgress(0);
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to add committee member',
      });
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateMember = async (formData: FormData) => {
    if (!editingMember) return;

    // Verify session is available
    if (!session) {
      toast.error('Error', {
        description: 'You must be logged in to update committee members',
      });
      return;
    }

    // Ensure Supabase client has the current session
    const { data: { session: currentSession } } = await supabase.auth.getSession();
    if (!currentSession) {
      toast.error('Error', {
        description: 'Session expired. Please log in again',
      });
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      let imageUrl = editingMember.image;

      // Upload new image if provided
      if (image) {
        setUploadProgress(30);
        imageUrl = await uploadCommitteePhoto(image, editingMember.id);
        setUploadProgress(70);
      }

      // Update committee member
      await updateMutation.mutateAsync({
        memberId: editingMember.id,
        updates: {
          name: formData.get('name') as string,
          designation: formData.get('designation') as string,
          order: parseInt(formData.get('order') as string),
          image: imageUrl,
        },
      });

      setUploadProgress(100);
      
      toast.success('Success', {
        description: 'Member updated successfully',
      });
      setEditingMember(null);
      setImage(null);
      setUploadProgress(0);
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to update member',
      });
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm('Are you sure you want to delete this member?')) return;

    try {
      await deleteMutation.mutateAsync(id);

      toast.success('Success', {
        description: 'Member deleted successfully',
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to delete member',
      });
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Add Committee Member</CardTitle>
          <CardDescription>
            Add a new member to the committee section
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" disabled={isProcessing}>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required disabled={isProcessing} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Input id="designation" name="designation" required disabled={isProcessing} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="order">Display Order</Label>
              <Input 
                id="order" 
                name="order" 
                type="number" 
                required 
                min={1}
                disabled={isProcessing}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="image">Image</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                required
                disabled={isProcessing}
              />
              {isUploading && uploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Uploading image...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <Button type="submit" disabled={isCreating || !image}>
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isUploading ? 'Uploading...' : 'Adding Member...'}
                </>
              ) : (
                'Add Member'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Committee Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Committee Members</CardTitle>
          <CardDescription>Manage existing committee members</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingMembers ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border rounded-lg p-4 space-y-4">
                  <Skeleton className="h-48 w-full rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <div className="flex gap-2">
                    <Skeleton className="h-9 w-16" />
                    <Skeleton className="h-9 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-lg font-medium mb-2">No committee members yet</p>
              <p className="text-sm">Add your first committee member using the form above</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {members.map((member) => (
              <div
                key={member.id}
                className="border rounded-lg p-4 space-y-4"
              >
                <div className="relative h-48 w-full">
                  <ImageWithUrl
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
                <div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.designation}</p>
                  <p className="text-sm text-muted-foreground">Order: {member.order}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingMember(member)}
                    disabled={isProcessing}
                  >
                    <Edit2 className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteMember(member.id)}
                    disabled={isProcessing || isDeleting}
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </>
                    )}
                  </Button>
                </div>
              </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Member Dialog */}
      <Dialog open={!!editingMember} onOpenChange={() => setEditingMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Committee Member</DialogTitle>
          </DialogHeader>
          <form
            ref={editFormRef}
            onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const form = editFormRef.current || e.currentTarget;
              if (!form || !(form instanceof HTMLFormElement)) {
                toast.error('Error', {
                  description: 'Form element not found',
                });
                return;
              }
              handleUpdateMember(new FormData(form));
            }}
            className="space-y-4"
            disabled={isProcessing}
          >
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                name="name"
                defaultValue={editingMember?.name}
                required
                disabled={isProcessing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-designation">Designation</Label>
              <Input
                id="edit-designation"
                name="designation"
                defaultValue={editingMember?.designation}
                required
                disabled={isProcessing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-order">Display Order</Label>
              <Input
                id="edit-order"
                name="order"
                type="number"
                defaultValue={editingMember?.order}
                required
                min={1}
                disabled={isProcessing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-image">New Image (Optional)</Label>
              <Input
                id="edit-image"
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                disabled={isProcessing}
              />
              {isUploading && uploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Uploading image...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingMember(null);
                  setImage(null);
                  setUploadProgress(0);
                }}
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isUploading ? 'Uploading...' : 'Saving Changes...'}
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}