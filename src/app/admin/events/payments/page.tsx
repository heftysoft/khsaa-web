"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useAllEventPayments, useUpdatePaymentStatus } from "@/hooks/use-events";
import { LoadingSpinner } from "@/components/loading-spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import Image from "next/image";

interface Payment {
  id: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: string;
  proof: string;
  createdAt: string;
  event: {
    id: string;
    title: string;
  };
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export default function EventPaymentsPage() {
  const { data: paymentsData, isLoading: isLoadingPayments, error: paymentsError } = useAllEventPayments();
  const updatePaymentStatus = useUpdatePaymentStatus();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<string>("ALL");

  // Transform payment data to match the expected format
  const payments = useMemo(() => {
    if (!paymentsData) return [];
    return paymentsData.map((payment) => ({
      id: payment.id,
      amount: payment.amount,
      paymentMethod: payment.payment_method,
      transactionId: payment.transaction_id,
      status: payment.status || 'PENDING',
      proof: payment.proof || '',
      createdAt: payment.created_at || new Date().toISOString(),
      event: payment.event ? {
        id: payment.event.id,
        title: payment.event.title,
      } : { id: payment.event_id, title: 'Unknown Event' },
      user: payment.user ? {
        id: payment.user.id,
        name: payment.user.name || 'Unknown',
        email: payment.user.email || '',
      } : { id: payment.user_id, name: 'Unknown', email: '' },
    })) as Payment[];
  }, [paymentsData]);

  const handleApprove = async (eventId: string, paymentId: string) => {
    try {
      await updatePaymentStatus.mutateAsync({
        paymentId,
        status: 'APPROVED',
      });
      toast.success('Success', {
        description: "Payment approved successfully",
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : "Failed to approve payment",
      });
    }
  };

  const handleReject = async (eventId: string, paymentId: string) => {
    try {
      await updatePaymentStatus.mutateAsync({
        paymentId,
        status: 'REJECTED',
      });
      toast.success('Success', {
        description: "Payment rejected successfully",
      });
    } catch (error) {
      toast.error('Error', {
        description: error instanceof Error ? error.message : "Failed to reject payment",
      });
    }
  };

  // Get unique events for filter
  const events = Array.from(new Set(payments.map(p => p.event.id))).map(id => ({
    id,
    title: payments.find(p => p.event.id === id)?.event.title || ''
  }));

  // Filter payments based on status, event, and search query
  const filteredPayments = useMemo(() => {
    let filtered = [...payments];

    if (statusFilter !== "ALL") {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    if (selectedEvent !== "ALL") {
      filtered = filtered.filter(p => p.event.id === selectedEvent);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.user.name.toLowerCase().includes(query) ||
          p.user.email.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [payments, statusFilter, selectedEvent, searchQuery]);

  if (isLoadingPayments) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (paymentsError) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <p className="text-lg text-red-600">Error loading payments</p>
          <p className="text-sm text-gray-600 mt-2">
            {paymentsError instanceof Error ? paymentsError.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Event Payments</CardTitle>
          <CardDescription>Manage event payment approvals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="w-[200px]">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-[200px]">
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by event" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Events</SelectItem>
                  {events.map(event => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredPayments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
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
                {payments.length === 0
                  ? "There are no event payments yet. Payments will appear here once users make payments for events."
                  : "No payments match your current filters. Try adjusting your search or filter criteria."}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Proof</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.event.title}</TableCell>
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
                    <TableCell>{format(new Date(payment.createdAt), "PPp")}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          payment.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : payment.status === "APPROVED"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      {payment.proof && (
                        <div
                          className="relative h-10 w-10 cursor-pointer rounded-md overflow-hidden"
                          onClick={() => setSelectedImage(payment.proof)}
                        >
                          <Image
                            src={payment.proof}
                            alt="Payment Proof"
                            fill
                            className="object-cover hover:opacity-80 transition-opacity"
                          />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {payment.status === "PENDING" && (
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleApprove(payment.event.id, payment.id)}
                            disabled={updatePaymentStatus.isPending}
                            size="sm"
                          >
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(payment.event.id, payment.id)}
                            disabled={updatePaymentStatus.isPending}
                            variant="destructive"
                            size="sm"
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
          </div>
          )}
        </CardContent>
      </Card>

      {/* Image Preview Dialog */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Payment Proof</DialogTitle>
          </DialogHeader>
          {selectedImage && (
            <div className="relative w-full h-[80vh]">
              <Image
                src={selectedImage}
                alt="Payment Proof"
                fill
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
