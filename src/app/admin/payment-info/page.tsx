"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { usePaymentInfo, useUpdatePaymentInfo } from "@/hooks/use-payment-info";
import { LoadingSpinner } from "@/components/loading-spinner";

interface PaymentInfoForm {
  bankInfo: string;
  bkashInfo: string;
  nagadInfo: string;
  rocketInfo: string;
}

export default function PaymentInfoPage() {
  const { data: paymentInfoData, isLoading: isLoadingPaymentInfo, error: paymentInfoError } = usePaymentInfo();
  const updatePaymentInfo = useUpdatePaymentInfo();

  // Transform database format (snake_case) to form format (camelCase)
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfoForm>({
    bankInfo: "",
    bkashInfo: "",
    nagadInfo: "",
    rocketInfo: "",
  });

  // Update form when data loads
  useEffect(() => {
    if (paymentInfoData) {
      setPaymentInfo({
        bankInfo: paymentInfoData.bank_info || "",
        bkashInfo: paymentInfoData.bkash_info || "",
        nagadInfo: paymentInfoData.nagad_info || "",
        rocketInfo: paymentInfoData.rocket_info || "",
      });
    }
  }, [paymentInfoData]);

  const handleSubmit = async () => {
    try {
      // Transform form format (camelCase) to database format (snake_case)
      // All fields are optional - only send fields that have values
      const updates: Record<string, string | null> = {};
      
      if (paymentInfo.bankInfo.trim()) {
        updates.bank_info = paymentInfo.bankInfo.trim();
      } else {
        updates.bank_info = null;
      }
      
      if (paymentInfo.bkashInfo.trim()) {
        updates.bkash_info = paymentInfo.bkashInfo.trim();
      } else {
        updates.bkash_info = null;
      }
      
      if (paymentInfo.nagadInfo.trim()) {
        updates.nagad_info = paymentInfo.nagadInfo.trim();
      } else {
        updates.nagad_info = null;
      }
      
      if (paymentInfo.rocketInfo.trim()) {
        updates.rocket_info = paymentInfo.rocketInfo.trim();
      } else {
        updates.rocket_info = null;
      }

      await updatePaymentInfo.mutateAsync(updates);
      toast.success("Payment information updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error 
          ? error.message 
          : "Failed to update payment information"
      );
    }
  };

  if (isLoadingPaymentInfo) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (paymentInfoError) {
    return (
      <div className="container py-8">
        <div className="text-center">
          <p className="text-lg text-red-600">Error loading payment information</p>
          <p className="text-sm text-gray-600 mt-2">
            {paymentInfoError instanceof Error ? paymentInfoError.message : 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Card>
        <CardHeader>
          <CardTitle>Payment Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Bank Information</Label>
            <Textarea
              placeholder="Enter bank account details, branch information, etc."
              value={paymentInfo.bankInfo}
              onChange={(e) =>
                setPaymentInfo((prev) => ({
                  ...prev,
                  bankInfo: e.target.value,
                }))
              }
              rows={5}
            />
          </div>

          <div className="space-y-2">
            <Label>bKash Information</Label>
            <Textarea
              placeholder="Enter bKash number and payment instructions"
              value={paymentInfo.bkashInfo}
              onChange={(e) =>
                setPaymentInfo((prev) => ({
                  ...prev,
                  bkashInfo: e.target.value,
                }))
              }
              rows={5}
            />
          </div>

          <div className="space-y-2">
            <Label>Nagad Information</Label>
            <Textarea
              placeholder="Enter Nagad number and payment instructions"
              value={paymentInfo.nagadInfo}
              onChange={(e) =>
                setPaymentInfo((prev) => ({
                  ...prev,
                  nagadInfo: e.target.value,
                }))
              }
              rows={5}
            />
          </div>

          <div className="space-y-2">
            <Label>Rocket Information</Label>
            <Textarea
              placeholder="Enter Rocket number and payment instructions"
              value={paymentInfo.rocketInfo}
              onChange={(e) =>
                setPaymentInfo((prev) => ({
                  ...prev,
                  rocketInfo: e.target.value,
                }))
              }
              rows={5}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={updatePaymentInfo.isPending}
            className="w-full"
          >
            {updatePaymentInfo.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
