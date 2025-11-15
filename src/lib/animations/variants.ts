/**
 * Reusable Animation Variants
 * Pre-defined animation patterns for consistent motion design
 */

import { Variants } from 'framer-motion';
import { animationConfig } from './config';

// Check for reduced motion
const prefersReducedMotion = animationConfig.prefersReducedMotion();
const reducedMotionTransition = {
  duration: animationConfig.reducedMotion.duration,
  ease: animationConfig.reducedMotion.ease,
};

// Page transition variants
export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeIn,
        },
  },
};

// Card animation variants
export const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    rotateX: prefersReducedMotion ? 0 : -10,
  },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.slow,
          ease: animationConfig.easing.easeOut,
        },
  },
  hover: {
    scale: prefersReducedMotion ? 1 : 1.03,
    rotateY: prefersReducedMotion ? 0 : 5,
    rotateX: prefersReducedMotion ? 0 : 2,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeInOut,
        },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: animationConfig.timing.fast,
    },
  },
};

// Button animation variants
export const buttonVariants: Variants = {
  rest: {
    scale: 1,
    y: 0,
  },
  hover: {
    scale: prefersReducedMotion ? 1 : 1.05,
    y: prefersReducedMotion ? 0 : -2,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeOut,
        },
  },
  tap: {
    scale: 0.95,
    y: 0,
    transition: {
      duration: animationConfig.timing.fast,
    },
  },
  loading: {
    scale: 1,
    opacity: 0.7,
  },
};

// Fade in variants
export const fadeInVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Slide up variants
export const slideUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Scale in variants
export const scaleInVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Stagger container variants
export const staggerContainer: Variants = {
  hidden: {
    opacity: 0,
  },
  show: {
    opacity: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          staggerChildren: 0.1,
          delayChildren: 0.2,
        },
  },
};

// Stagger item variants
export const staggerItem: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Menu variants
export const menuVariants: Variants = {
  closed: {
    opacity: 0,
    y: -20,
    scale: 0.95,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeIn,
        },
  },
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          staggerChildren: 0.05,
          delayChildren: 0.1,
        },
  },
};

// Menu item variants
export const menuItemVariants: Variants = {
  closed: {
    opacity: 0,
    x: -20,
  },
  open: {
    opacity: 1,
    x: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Lightbox variants
export const lightboxVariants: Variants = {
  closed: {
    opacity: 0,
    scale: 0.8,
    rotateY: prefersReducedMotion ? 0 : -90,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeIn,
        },
  },
  open: {
    opacity: 1,
    scale: 1,
    rotateY: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.slow,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Shake animation (for errors)
export const shakeVariants: Variants = {
  shake: {
    x: [0, -10, 10, -10, 10, 0],
    transition: {
      duration: 0.5,
      ease: animationConfig.easing.easeInOut,
    },
  },
};

// Pulse animation (for loading)
export const pulseVariants: Variants = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Spinner rotation
export const spinnerVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Input label variants (floating label)
export const inputLabelVariants: Variants = {
  unfocused: {
    y: 0,
    scale: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeOut,
        },
  },
  focused: {
    y: -20,
    scale: 0.85,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Input border/underline variants
export const inputBorderVariants: Variants = {
  unfocused: {
    scaleX: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeIn,
        },
  },
  focused: {
    scaleX: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

// Error message variants
export const errorMessageVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.fast,
          ease: animationConfig.easing.easeIn,
        },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          type: 'spring',
          stiffness: 500,
          damping: 30,
        },
  },
};

// Counter animation variants
export const counterVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: prefersReducedMotion
      ? reducedMotionTransition
      : {
          duration: animationConfig.timing.normal,
          ease: animationConfig.easing.easeOut,
        },
  },
};

