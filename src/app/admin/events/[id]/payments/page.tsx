'use client';

import { useState, use } from 'react';
import { Button } from '@/components/ui/button';
import { useEventPayments, useUpdatePaymentStatus } from '@/hooks/use-events';
import { LoadingSpinner } from '@/components/loading-spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface Payment {
  id: string;
  user: {
    name: string;
    email: string;
  };
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: string;
  proof: string;
  createdAt: string;
}

export default function EventPaymentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: paymentsData, isLoading, error } = useEventPayments(id);
  const updatePaymentStatus = useUpdatePaymentStatus();

  // Transform payment data to match the expected format
  const payments = paymentsData?.map((payment) => ({
    id: payment.id,
    user: payment.user ? {
      name: payment.user.name || 'Unknown',
      email: payment.user.email || '',
    } : { name: 'Unknown', email: '' },
    amount: payment.amount,
    paymentMethod: payment.payment_method,
    transactionId: payment.transaction_id,
    status: payment.status || 'PENDING',
    proof: payment.proof || '',
    createdAt: payment.created_at || new Date().toISOString(),
  })) || [];

  const handleUpdateStatus = async (paymentId: string, status: string) => {
    try {
      await updatePaymentStatus.mutateAsync({
        paymentId,
        status: status as 'APPROVED' | 'REJECTED',
      });
      toast.success('Success', {
        description: 'Payment status updated successfully',
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Failed to update payment status',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <div className="text-center">
          <p className="text-lg text-red-600">Error loading payments</p>
          <p className="text-sm text-gray-600 mt-2">
            {error instanceof Error ? error.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-2xl font-bold mb-6">Event Payments</h1>
      
      {payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center border rounded-lg">
          <div className="rounded-full bg-muted p-6 mb-4">
            <svg
              className="h-12 w-12 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2">No Payment Information</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            There are no payments for this event yet. Payments will appear here once users make payments.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Proof</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>
                <div>
                  <div className="font-medium">{payment.user.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {payment.user.email}
                  </div>
                </div>
              </TableCell>
              <TableCell>৳{payment.amount}</TableCell>
              <TableCell>{payment.paymentMethod}</TableCell>
              <TableCell>{payment.transactionId}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    payment.status === 'APPROVED'
                      ? 'default'
                      : payment.status === 'REJECTED'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {payment.status}
                </Badge>
              </TableCell>
              <TableCell>
                {payment.proof && (
                  <a
                    href={payment.proof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:underline"
                  >
                    View Proof
                  </a>
                )}
              </TableCell>
              <TableCell>
                {payment.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleUpdateStatus(payment.id, 'APPROVED')}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleUpdateStatus(payment.id, 'REJECTED')}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      )}
    </div>
  );
}