'use client';

import { motion, HTMLMotionProps, Variants } from 'framer-motion';
import { useScrollAnimation } from '@/lib/animations/hooks';
import { fadeInVariants, slideUpVariants, scaleInVariants } from '@/lib/animations/variants';
import { ReactNode } from 'react';

interface AnimatedSectionProps extends Omit<HTMLMotionProps<'section'>, 'children'> {
  children: ReactNode;
  variant?: 'fade' | 'slide' | 'scale';
  threshold?: number;
  delay?: number;
  className?: string;
}

const variantMap: Record<string, Variants> = {
  fade: fadeInVariants,
  slide: slideUpVariants,
  scale: scaleInVariants,
};

export function AnimatedSection({
  children,
  variant = 'slide',
  threshold = 0.1,
  delay = 0,
  className = '',
  ...props
}: AnimatedSectionProps) {
  const { ref, controls } = useScrollAnimation(threshold);

  const selectedVariants = variantMap[variant];
  const customVariants = {
    ...selectedVariants,
    visible: {
      ...selectedVariants.visible,
      transition: {
        ...(typeof selectedVariants.visible === 'object' && 'transition' in selectedVariants.visible
          ? selectedVariants.visible.transition
          : {}),
        delay,
      },
    },
  };

  return (
    <motion.section
      ref={ref}
      variants={customVariants}
      initial="hidden"
      animate={controls}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  );
}

