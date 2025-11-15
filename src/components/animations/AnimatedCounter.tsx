'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { counterVariants } from '@/lib/animations/variants';
import { useScrollAnimation } from '@/lib/animations/hooks';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  triggerOnView?: boolean;
  className?: string;
  onComplete?: () => void;
}

export function AnimatedCounter({
  value,
  duration = 2,
  prefix = '',
  suffix = '',
  decimals = 0,
  triggerOnView = true,
  className = '',
  onComplete,
}: AnimatedCounterProps) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const { ref, inView } = useScrollAnimation(0.3, true);

  useEffect(() => {
    if (inView && triggerOnView && !hasAnimated) {
      setHasAnimated(true);
    }
  }, [inView, triggerOnView, hasAnimated]);

  const shouldAnimate = triggerOnView ? hasAnimated : true;

  return (
    <motion.div
      ref={triggerOnView ? ref : undefined}
      variants={counterVariants}
      initial="hidden"
      animate={shouldAnimate ? 'visible' : 'hidden'}
      className={className}
    >
      {shouldAnimate ? (
        <CountUp
          start={0}
          end={value}
          duration={duration}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
          separator=","
          onEnd={onComplete}
          enableScrollSpy={!triggerOnView}
          scrollSpyOnce={true}
        />
      ) : (
        <span>
          {prefix}
          {0}
          {suffix}
        </span>
      )}
    </motion.div>
  );
}

