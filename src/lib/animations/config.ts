/**
 * Animation Design System Configuration
 * Defines timing, easing, and motion preferences
 */

export const animationConfig = {
  // Timing durations (in seconds)
  timing: {
    fast: 0.2,
    normal: 0.3,
    slow: 0.5,
    slower: 0.8,
  },

  // Easing functions (cubic-bezier)
  easing: {
    easeInOut: [0.4, 0, 0.2, 1] as [number, number, number, number],
    easeOut: [0, 0, 0.2, 1] as [number, number, number, number],
    easeIn: [0.4, 0, 1, 1] as [number, number, number, number],
    bounce: [0.68, -0.55, 0.265, 1.55] as [number, number, number, number],
  },

  // Reduced motion configuration
  reducedMotion: {
    duration: 0.01,
    ease: "linear" as const,
  },

  // Check for reduced motion preference
  prefersReducedMotion: () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },
};

export type AnimationTiming = keyof typeof animationConfig.timing;
export type AnimationEasing = keyof typeof animationConfig.easing;

