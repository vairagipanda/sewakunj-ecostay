import React from 'react';
import { cn } from '@/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-ink-700 mb-1.5">
            {label}
            {props.required && <span className="text-terracotta-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            className={cn(
              'w-full px-3.5 py-2.5 text-sm bg-white/95 border rounded-xl text-ink-900 placeholder:text-ink-500/70 transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-terracotta-400 focus:border-terracotta-400',
              'disabled:bg-parchment-200/60 disabled:text-ink-500 disabled:cursor-not-allowed',
              error ? 'border-red-600 focus:ring-red-400' : 'border-parchment-300 hover:border-parchment-400',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-ink-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
