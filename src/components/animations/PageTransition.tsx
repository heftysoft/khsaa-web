'use client';

import { motion, AnimatePresence, Variants } from 'framer-motion';
import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface PageTransitionProps {
  children: ReactNode;
  route?: string;
  direction?: 'forward' | 'back' | 'same';
}

// Enhanced page variants with direction support
const getPageVariants = (direction: string): Variants => ({
  initial: {
    opacity: 0,
    x: direction === 'forward' ? 100 : direction === 'back' ? -100 : 0,
    y: direction === 'deeper' ? 0 : 20,
    scale: direction === 'deeper' ? 0.9 : 1,
  },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.4, 0, 0.2, 1],
    },
  },
  exit: {
    opacity: 0,
    x: direction === 'forward' ? -100 : 100,
    y: direction === 'deeper' ? 0 : -20,
    scale: direction === 'deeper' ? 1.1 : 1,
    transition: {
      duration: 0.2,
      ease: [0.4, 0, 1, 1],
    },
  },
});

export function PageTransition({ 
  children, 
  route,
  direction = 'same' 
}: PageTransitionProps) {
  const pathname = usePathname();
  const key = route || pathname;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={key}
        variants={getPageVariants(direction)}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

