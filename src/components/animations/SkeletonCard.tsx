'use client';

import { motion } from 'framer-motion';
import { pulseVariants } from '@/lib/animations/variants';
import { cn } from '@/lib/utils';

interface SkeletonCardProps {
  className?: string;
  lines?: number;
}

export function SkeletonCard({ className = '', lines = 3 }: SkeletonCardProps) {
  return (
    <motion.div
      variants={pulseVariants}
      animate="animate"
      className={cn('rounded-lg bg-muted p-6 space-y-4', className)}
    >
      {/* Title skeleton */}
      <div className="h-6 bg-muted-foreground/20 rounded w-3/4" />
      
      {/* Content lines */}
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'h-4 bg-muted-foreground/20 rounded',
            i === lines - 1 ? 'w-1/2' : 'w-full'
          )}
        />
      ))}
    </motion.div>
  );
}

