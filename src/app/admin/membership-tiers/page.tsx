'use client';

import { useMemo } from 'react';
import { format } from "date-fns";
import { useMembershipTiers } from "@/hooks/use-membership";
import { DataTable } from "@/components/admin/data-table";
import { columns } from "./columns";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { LoadingSpinner } from "@/components/loading-spinner";

export default function MembershipTiersPage() {
  const { data: tiersData, isLoading, error } = useMembershipTiers();

  const formattedTiers = useMemo(() => {
    if (!tiersData) return [];
    
    return tiersData.map((tier) => ({
      id: tier.id,
      name: tier.name,
      type: tier.type,
      period: tier.period,
      amount: tier.amount,
      description: tier.description || "N/A",
      benefits: tier.benefits,
      createdAt: format(new Date(tier.created_at), "PPP"),
    }));
  }, [tiersData]);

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
          <p className="text-lg text-red-600">Error loading membership tiers</p>
          <p className="text-sm text-gray-600 mt-2">
            {error instanceof Error ? error.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Membership Tiers</h1>
        <Button asChild>
          <Link href="/admin/membership-tiers/new">Add New Tier</Link>
        </Button>
      </div>
      <DataTable columns={columns} data={formattedTiers} searchKey="name" />
    </div>
  );
}