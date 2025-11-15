'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import {
  inputLabelVariants,
  inputBorderVariants,
  errorMessageVariants,
  shakeVariants,
} from '@/lib/animations/variants';
import { animationConfig } from '@/lib/animations/config';
import { cn } from '@/lib/utils';

interface AnimatedInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onFocus' | 'onBlur'> {
  label: string;
  error?: string;
  success?: boolean;
  showSuccessIcon?: boolean;
  helperText?: string;
  loading?: boolean;
  containerClassName?: string;
  showPasswordToggle?: boolean;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
}

export function AnimatedInput({
  label,
  error,
  success = false,
  showSuccessIcon = true,
  helperText,
  loading = false,
  containerClassName,
  className,
  showPasswordToggle = false,
  onFocus,
  onBlur,
  value,
  type,
  maxLength,
  ...props
}: AnimatedInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prefersReducedMotion = animationConfig.prefersReducedMotion();
  
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;
  const shouldShowPasswordToggle = showPasswordToggle && isPassword;

  useEffect(() => {
    setHasValue(!!value || !!(inputRef.current?.value));
  }, [value]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    setHasValue(!!e.target.value);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    setHasValue(!!e.target.value);
    onBlur?.(e);
  };

  const isLabelFloating = isFocused || hasValue;
  const hasError = !!error;
  const showSuccess = success && !hasError && hasValue;
  const currentLength = typeof value === 'string' ? value.length : (inputRef.current?.value.length || 0);

  return (
    <div className={cn('relative w-full', containerClassName)}>
      <motion.div
        className="relative"
        variants={hasError && !prefersReducedMotion ? shakeVariants : undefined}
        animate={hasError && !prefersReducedMotion ? 'shake' : undefined}
      >
        {/* Focus Glow Effect */}
        <motion.div
          className={cn(
            'absolute inset-0 rounded-lg -z-10',
            'bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20',
            'dark:from-blue-400/20 dark:via-purple-400/20 dark:to-blue-400/20',
            'blur-sm opacity-0'
          )}
          animate={{
            opacity: isFocused && !hasError && !showSuccess ? 1 : 0,
            scale: isFocused && !hasError && !showSuccess ? 1.02 : 1,
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Background Color Change on Focus */}
        <motion.div
          className={cn(
            'absolute inset-0 rounded-lg -z-10',
            'bg-gray-50 dark:bg-gray-900/50'
          )}
          animate={{
            opacity: isFocused ? 0.5 : 0,
          }}
          transition={{ duration: 0.2 }}
        />

        <div className="relative">
          <input
            ref={inputRef}
            type={inputType || 'text'}
            value={value}
            onFocus={handleFocus}
            onBlur={handleBlur}
            maxLength={maxLength}
            className={cn(
              'peer w-full px-4 pt-6 pb-2 bg-transparent border-2 rounded-lg',
              'focus:outline-none transition-all duration-200',
              'placeholder:text-transparent',
              hasError
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
                : showSuccess
                  ? 'border-green-500 focus:border-green-600 focus:ring-2 focus:ring-green-500/20'
                  : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:focus:border-blue-400',
              (shouldShowPasswordToggle || (showSuccess && showSuccessIcon) || hasError || loading) && 'pr-12',
              className
            )}
            {...props}
          />

          {/* Floating Label */}
          <motion.label
            className={cn(
              'absolute left-4 pointer-events-none transition-colors',
              isLabelFloating
                ? hasError
                  ? 'text-red-500'
                  : showSuccess
                    ? 'text-green-500'
                    : 'text-blue-500 dark:text-blue-400'
                : 'text-gray-500 dark:text-gray-400'
            )}
            variants={inputLabelVariants}
            animate={isLabelFloating ? 'focused' : 'unfocused'}
          >
            {label}
          </motion.label>

          {/* Animated Underline/Border */}
          <motion.div
            className={cn(
              'absolute bottom-0 left-0 right-0 h-0.5 origin-left',
              hasError
                ? 'bg-red-500'
                : showSuccess
                  ? 'bg-green-500'
                  : 'bg-blue-500 dark:bg-blue-400'
            )}
            variants={inputBorderVariants}
            animate={isFocused ? 'focused' : 'unfocused'}
          />

          {/* Right Side Icons Container */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {/* Password Toggle */}
            {shouldShowPasswordToggle && (
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors p-1"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </motion.button>
            )}

            {/* Loading Spinner */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success Icon with Draw Animation */}
            <AnimatePresence>
              {showSuccess && showSuccessIcon && !loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0, rotate: -180 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0, rotate: 180 }}
                  transition={{ 
                    duration: 0.4,
                    type: 'spring',
                    stiffness: 200,
                    damping: 15
                  }}
                >
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Icon with Pulse */}
            <AnimatePresence>
              {hasError && !loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1,
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: 2,
                      ease: 'easeInOut'
                    }}
                  >
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Helper Text or Error Message */}
      <AnimatePresence mode="wait">
        {hasError ? (
          <motion.div
            key="error"
            variants={errorMessageVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="mt-2 flex items-center gap-2 text-sm text-red-500"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        ) : helperText ? (
          <motion.div
            key="helper"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="mt-2 text-sm text-gray-500 dark:text-gray-400"
          >
            {helperText}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Character Counter */}
      {maxLength && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isFocused || hasValue ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'mt-1 text-xs text-right',
            currentLength > maxLength * 0.9
              ? 'text-orange-500'
              : currentLength >= maxLength
                ? 'text-red-500'
                : 'text-gray-400 dark:text-gray-500'
          )}
        >
          {currentLength} / {maxLength}
        </motion.div>
      )}
    </div>
  );
}

