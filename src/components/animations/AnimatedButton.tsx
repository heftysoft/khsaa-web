'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { buttonVariants } from '@/lib/animations/variants';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'destructive' | 'link';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  asChild?: boolean;
}

export function AnimatedButton({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  asChild = false,
  ...props
}: AnimatedButtonProps) {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const variantClasses = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    link: 'text-primary underline-offset-4 hover:underline',
  };

  // If asChild is true, render children directly with animation wrapper
  if (asChild && typeof children === 'object' && children !== null && 'type' in children) {
    return (
      <motion.div
        variants={buttonVariants}
        initial="rest"
        animate={loading ? 'loading' : 'rest'}
        whileHover={disabled || loading ? undefined : 'hover'}
        whileTap={disabled || loading ? undefined : 'tap'}
        className="inline-block"
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.button
      variants={buttonVariants}
      initial="rest"
      animate={loading ? 'loading' : 'rest'}
      whileHover={disabled || loading ? undefined : 'hover'}
      whileTap={disabled || loading ? undefined : 'tap'}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'disabled:pointer-events-none disabled:opacity-50',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {loading && (
        <motion.div
          variants={{
            animate: {
              rotate: 360,
              transition: {
                duration: 1,
                repeat: Infinity,
                ease: 'linear',
              },
            },
          }}
          animate="animate"
          className="mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"
        />
      )}
      {children}
    </motion.button>
  );
}

