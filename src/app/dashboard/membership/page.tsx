"use client";

import { MotionDiv } from "@/components/motion";
import { toast } from "sonner";
import {
  MembershipDetails,
  type MembershipTier,
} from "@/components/membership/membership-details";
import { type CreateMembershipFormData } from "@/components/membership/membership-details";
import { 
  useMemberships, 
  useMembershipTiers,
  useCreateMembership,
  useCancelMembership,
  useRenewMembership,
} from "@/hooks/use-membership";
import { LoadingSpinner } from "@/components/loading-spinner";

export default function MembershipPage() {
  const { data: memberships, isLoading: isLoadingMemberships, error: membershipError } = useMemberships();
  const { data: tiers, isLoading: isLoadingTiers, error: tiersError } = useMembershipTiers();
  const createMembership = useCreateMembership();
  const cancelMembership = useCancelMembership();
  const renewMembership = useRenewMembership();

  // Get the first (current) membership if available
  const membership = memberships?.[0] || null;

  const handleCreateMembership = async (data: CreateMembershipFormData) => {
    try {
      await createMembership.mutateAsync({
        tierId: data.tierId,
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
        paymentDetails: data.paymentDetails,
        paymentProof: data.paymentProof,
      });
      toast.success("Success", {
        description: "Membership created successfully",
      });
    } catch (error) {
      toast.error("Error", {
        description: error instanceof Error ? error.message : "Failed to create membership",
      });
    }
  };

  const handleCancelMembership = async () => {
    if (!membership?.id) return;
    
    try {
      await cancelMembership.mutateAsync(membership.id);
      toast.success("Success", {
        description: "Membership cancelled successfully",
      });
    } catch (error) {
      toast.error("Error", {
        description: error instanceof Error ? error.message : "Failed to cancel membership",
      });
    }
  };

  const handleRenewMembership = async () => {
    if (!membership?.id) return;
    
    try {
      await renewMembership.mutateAsync(membership.id);
      toast.success("Success", {
        description: "Membership renewed successfully",
      });
    } catch (error) {
      toast.error("Error", {
        description: error instanceof Error ? error.message : "Failed to renew membership",
      });
    }
  };

  if (isLoadingMemberships || isLoadingTiers) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (membershipError || tiersError) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <p className="text-lg text-red-600">Error loading membership data</p>
          <p className="text-sm text-gray-600 mt-2">
            {membershipError instanceof Error ? membershipError.message : tiersError instanceof Error ? tiersError.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold mb-8">Membership Management</h1>
        <div className="max-w-2xl mx-auto">
          <MembershipDetails
            membership={membership}
            tiers={tiers || []}
            onCreateMembership={handleCreateMembership}
            onCancelMembership={handleCancelMembership}
            onRenewMembership={handleRenewMembership}
          />
        </div>
      </MotionDiv>
    </div>
  );
}
