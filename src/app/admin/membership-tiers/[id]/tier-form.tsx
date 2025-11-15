'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { useMembershipTier, useCreateMembershipTier, useUpdateMembershipTier } from '@/hooks/use-membership';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const formSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['GENERAL', 'HONORABLE', 'LIFETIME']),
  period: z.enum(['WEEKLY', 'MONTHLY', 'YEARLY', 'ONE_TIME']),
  amount: z.coerce.number().min(0),
  description: z.string().optional(),
  benefits: z.array(z.string()).default([]),
});

interface TierFormProps {
  id: string;
}

export function TierForm({ id }: TierFormProps) {
  const router = useRouter();
  const isEditing = id !== 'new';

  const { data: tier, isLoading: isLoadingTier } = useMembershipTier(id, { enabled: isEditing });
  const createMutation = useCreateMembershipTier();
  const updateMutation = useUpdateMembershipTier();

  // Memoize form values to prevent unnecessary recalculations
  const formValues = useMemo(() => {
    if (isEditing && tier) {
      return {
        name: tier.name,
        type: tier.type as 'GENERAL' | 'HONORABLE' | 'LIFETIME',
        period: tier.period as 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'ONE_TIME',
        amount: tier.amount,
        description: tier.description || '',
        benefits: tier.benefits || [],
      };
    }
    return {
      name: '',
      description: '',
      amount: 0,
      benefits: [],
      type: 'GENERAL' as const,
      period: 'MONTHLY' as const,
    };
  }, [isEditing, tier]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      amount: 0,
      benefits: [],
      type: 'GENERAL' as const,
      period: 'MONTHLY' as const,
    },
  });

  // Reset form when tier data loads (optimized - only when tier.id changes)
  useEffect(() => {
    if (isEditing && tier) {
      form.reset(formValues, {
        keepDefaultValues: false,
        keepValues: false,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing, JSON.stringify(tier), form, formValues]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({
          tierId: id,
          data: {
            name: values.name,
            type: values.type,
            period: values.period,
            amount: values.amount,
            description: values.description || null,
            benefits: values.benefits,
          },
        });
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          type: values.type,
          period: values.period,
          amount: values.amount,
          description: values.description || null,
          benefits: values.benefits,
        });
      }

      toast.success(`Tier ${isEditing ? 'updated' : 'created'} successfully`);
      router.push('/admin/membership-tiers');
      router.refresh();
    } catch (error) {
      console.error('Error saving tier:', error);
      toast.error(
        error instanceof Error 
          ? `Failed to save tier: ${error.message}`
          : 'Failed to save tier'
      );
    }
  }

  if (isEditing && isLoadingTier) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-lg">Loading tier data...</p>
        </div>
      </div>
    );
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">
        {isEditing ? 'Edit Membership Tier' : 'Create Membership Tier'}
      </h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Basic Membership" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value}
                    key={`type-${tier?.id || 'new'}-${field.value}`}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="GENERAL">General Member</SelectItem>
                      <SelectItem value="HONORABLE">Honorable Member</SelectItem>
                      <SelectItem value="LIFETIME">Lifetime Member</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="period"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Billing Period</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value}
                    key={`period-${tier?.id || 'new'}-${field.value}`}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="WEEKLY">Weekly</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="YEARLY">Yearly</SelectItem>
                      <SelectItem value="ONE_TIME">One Time</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount (৳)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe the membership tier..."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="benefits"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Benefits (one per line)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Access to alumni directory&#10;Newsletter subscription&#10;Event participation"
                    defaultValue={field.value.join('\n')}
                    onChange={e => field.onChange(e.target.value.split('\n').filter(Boolean))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Tier' : 'Create Tier'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/membership-tiers')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

