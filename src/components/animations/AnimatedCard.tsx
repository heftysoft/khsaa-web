'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { cardVariants } from '@/lib/animations/variants';
import { use3DTilt } from '@/lib/animations/hooks';
import { animationConfig } from '@/lib/animations/config';
import { ReactNode } from 'react';

interface AnimatedCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  variant?: '2d' | '3d' | 'auto';
  hoverEffect?: boolean;
  delay?: number;
  className?: string;
}

export function AnimatedCard({
  children,
  variant = 'auto',
  hoverEffect = true,
  delay = 0,
  className = '',
  ...props
}: AnimatedCardProps) {
  const prefersReducedMotion = animationConfig.prefersReducedMotion();
  const use3D = variant === '3d' || (variant === 'auto' && !prefersReducedMotion);
  
  const { rotateX, rotateY, handleMouseMove, handleMouseLeave } = use3DTilt();

  const customVariants = {
    ...cardVariants,
    visible: {
      ...cardVariants.visible,
      transition: {
        ...(typeof cardVariants.visible === 'object' && 'transition' in cardVariants.visible
          ? cardVariants.visible.transition
          : {}),
        delay,
      },
    },
  };

  if (use3D && hoverEffect) {
    return (
      <motion.div
        variants={customVariants}
        initial="hidden"
        animate="visible"
        whileHover="hover"
        whileTap="tap"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={customVariants}
      initial="hidden"
      animate="visible"
      whileHover={hoverEffect ? 'hover' : undefined}
      whileTap="tap"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

