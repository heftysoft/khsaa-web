'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ImageWithUrl } from '@/components/ui/image-with-url';
import { lightboxVariants } from '@/lib/animations/variants';
import { animationConfig } from '@/lib/animations/config';
import { cn } from '@/lib/utils';

interface Lightbox3DProps {
  images: { id: string; title: string; image: string }[];
  currentImage: number;
  onClose: () => void;
  sourceElement?: HTMLElement | null;
}

export function Lightbox3D({
  images,
  currentImage,
  onClose,
  sourceElement,
}: Lightbox3DProps) {
  const [index, setIndex] = useState(currentImage);
  const [direction, setDirection] = useState(0);
  const prefersReducedMotion = animationConfig.prefersReducedMotion();

  useEffect(() => {
    setIndex(currentImage);
  }, [currentImage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
      }
      if (e.key === 'ArrowRight') {
        setDirection(1);
        setIndex((i) => (i === images.length - 1 ? 0 : i + 1));
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [images.length, onClose]);

  // Get source element position for 3D entrance animation
  const getSourcePosition = () => {
    if (!sourceElement) return null;
    const rect = sourceElement.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - window.innerWidth / 2,
      y: rect.top + rect.height / 2 - window.innerHeight / 2,
      scale: rect.width / window.innerWidth,
    };
  };

  const sourcePos = getSourcePosition();

  // Enhanced 3D variants for image transitions
  const imageVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      rotateY: prefersReducedMotion ? 0 : direction > 0 ? 45 : -45,
      scale: 0.8,
    }),
    center: {
      x: 0,
      opacity: 1,
      rotateY: 0,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 },
        rotateY: { duration: 0.4 },
        scale: { duration: 0.3 },
      },
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      rotateY: prefersReducedMotion ? 0 : direction < 0 ? 45 : -45,
      scale: 0.8,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
        rotateY: { duration: 0.3 },
        scale: { duration: 0.2 },
      },
    }),
  };

  // Enhanced container variants with 3D entrance
  const containerVariants = {
    closed: {
      opacity: 0,
      scale: sourcePos ? sourcePos.scale : 0.8,
      rotateY: prefersReducedMotion ? 0 : -90,
      x: sourcePos ? sourcePos.x : 0,
      y: sourcePos ? sourcePos.y : 0,
      transition: {
        duration: prefersReducedMotion ? 0.2 : 0.3,
        ease: 'easeIn',
      },
    },
    open: {
      opacity: 1,
      scale: 1,
      rotateY: 0,
      x: 0,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.2 : 0.4,
        ease: 'easeOut',
      },
    },
  };

  return (
    <AnimatePresence>
      <motion.div
        variants={lightboxVariants}
        initial="closed"
        animate="open"
        exit="closed"
        className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center"
        onClick={onClose}
        style={{
          perspective: '1000px',
        }}
      >
        <motion.div
          variants={containerVariants}
          initial="closed"
          animate="open"
          exit="closed"
          className="relative w-full max-w-6xl mx-4"
          onClick={(e) => e.stopPropagation()}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Close Button */}
          <motion.button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-white/10"
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, rotate: -90 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, rotate: 90 }}
            transition={{ delay: 0.2 }}
          >
            <X size={24} />
          </motion.button>

          {/* Previous Button */}
          <motion.button
            onClick={() => {
              setDirection(-1);
              setIndex(index === 0 ? images.length - 1 : index - 1);
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-white/10"
            whileHover={{ scale: 1.1, x: -5 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: 0.3 }}
          >
            <ChevronLeft size={32} />
          </motion.button>

          {/* Image Container */}
          <div className="relative w-full aspect-video bg-black/50 rounded-lg overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={index}
                custom={direction}
                variants={imageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0"
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                <ImageWithUrl
                  src={images[index].image}
                  alt={images[index].title}
                  fill
                  className="object-contain"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Next Button */}
          <motion.button
            onClick={() => {
              setDirection(1);
              setIndex(index === images.length - 1 ? 0 : index + 1);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-white/10"
            whileHover={{ scale: 1.1, x: 5 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: 0.3 }}
          >
            <ChevronRight size={32} />
          </motion.button>

          {/* Image Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 0.4 }}
            className="absolute bottom-4 left-0 right-0 text-center text-white px-4"
          >
            <p className="text-lg font-medium mb-1">{images[index].title}</p>
            <p className="text-sm text-gray-300">
              {index + 1} of {images.length}
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

