'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ImageWithUrl } from '@/components/ui/image-with-url';
import { lightboxVariants } from '@/lib/animations/variants';

interface LightboxProps {
  images: { id: string; title: string; image: string }[];
  currentImage: number;
  onClose: () => void;
}

export function Lightbox({ images, currentImage, onClose }: LightboxProps) {
  const [index, setIndex] = useState(currentImage);
  const [direction, setDirection] = useState(0);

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

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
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
      >
        <motion.div
          className="relative w-full max-w-6xl mx-4"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.9 }}
        >
          <motion.button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-white/10"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={24} />
          </motion.button>

          <motion.button
            onClick={() => {
              setDirection(-1);
              setIndex(index === 0 ? images.length - 1 : index - 1);
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-white/10"
            whileHover={{ scale: 1.1, x: -5 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronLeft size={32} />
          </motion.button>

          <div className="relative w-full aspect-video bg-black/50 rounded-lg overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: 'spring', stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 },
                }}
                className="absolute inset-0"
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

          <motion.button
            onClick={() => {
              setDirection(1);
              setIndex(index === images.length - 1 ? 0 : index + 1);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-white/10"
            whileHover={{ scale: 1.1, x: 5 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronRight size={32} />
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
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