/**
 * Animation Hooks
 * Reusable hooks for common animation patterns
 */

import { useInView } from 'react-intersection-observer';
import { useAnimation, useMotionValue, useSpring } from 'framer-motion';
import { useEffect } from 'react';

/**
 * Hook for scroll-triggered animations
 */
export function useScrollAnimation(threshold = 0.1, triggerOnce = true) {
  const { ref, inView } = useInView({
    threshold,
    triggerOnce,
  });

  const controls = useAnimation();

  useEffect(() => {
    if (inView) {
      controls.start('visible');
    } else if (!triggerOnce) {
      controls.start('hidden');
    }
  }, [controls, inView, triggerOnce]);

  return { ref, controls, inView };
}

/**
 * Hook for 3D tilt interactions
 */
export function use3DTilt() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(y, { stiffness: 300, damping: 30 });
  const rotateY = useSpring(x, { stiffness: 300, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const rotateXValue = ((e.clientY - centerY) / rect.height) * 10;
    const rotateYValue = ((centerX - e.clientX) / rect.width) * 10;

    x.set(rotateYValue);
    y.set(rotateXValue);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return {
    rotateX,
    rotateY,
    handleMouseMove,
    handleMouseLeave,
  };
}

/**
 * Hook for parallax effect
 */
export function useParallax(speed = 0.5) {
  const y = useMotionValue(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      y.set(scrolled * speed);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed, y]);

  return y;
}

