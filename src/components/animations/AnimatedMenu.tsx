'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { menuVariants, menuItemVariants } from '@/lib/animations/variants';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
import Link from 'next/link';

export interface MenuItem {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
  active?: boolean;
  disabled?: boolean;
}

interface AnimatedMenuProps {
  items: MenuItem[];
  isOpen: boolean;
  onClose: () => void;
  className?: string;
  itemClassName?: string;
  onItemClick?: (item: MenuItem) => void;
}

export function AnimatedMenu({
  items,
  isOpen,
  onClose,
  className,
  itemClassName,
  onItemClick,
}: AnimatedMenuProps) {
  const handleItemClick = (item: MenuItem) => {
    if (item.disabled) return;

    if (item.onClick) {
      item.onClick();
    }

    onItemClick?.(item);
    if (!item.href) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Menu */}
          <motion.div
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className={cn(
              'fixed top-0 left-0 right-0 z-50',
              'bg-white dark:bg-gray-900',
              'shadow-lg border-b border-gray-200 dark:border-gray-800',
              className
            )}
          >
            <div className="container mx-auto px-4 py-4">
              <nav className="flex flex-col gap-2">
                {items.map((item) => {
                  const content = (
                    <>
                      {item.icon && (
                        <span className="flex-shrink-0">{item.icon}</span>
                      )}
                      <span className="flex-1 font-medium">{item.label}</span>
                      {item.active && (
                        <motion.div
                          layoutId="activeIndicator"
                          className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400"
                          initial={false}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                      )}
                    </>
                  );

                  const className = cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg w-full',
                    'text-left transition-colors',
                    'hover:bg-gray-100 dark:hover:bg-gray-800',
                    item.active
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300',
                    item.disabled && 'opacity-50 cursor-not-allowed',
                    itemClassName
                  );

                  if (item.href) {
                    return (
                      <motion.div
                        key={item.id}
                        variants={menuItemVariants}
                        whileHover={!item.disabled ? { x: 4 } : undefined}
                        whileTap={!item.disabled ? { scale: 0.98 } : undefined}
                      >
                        <Link
                          href={item.href}
                          onClick={() => {
                            handleItemClick(item);
                            onClose();
                          }}
                          className={className}
                        >
                          {content}
                        </Link>
                      </motion.div>
                    );
                  }

                  return (
                    <motion.button
                      key={item.id}
                      variants={menuItemVariants}
                      onClick={() => handleItemClick(item)}
                      disabled={item.disabled}
                      className={className}
                      whileHover={!item.disabled ? { x: 4 } : undefined}
                      whileTap={!item.disabled ? { scale: 0.98 } : undefined}
                    >
                      {content}
                    </motion.button>
                  );
                })}
              </nav>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

