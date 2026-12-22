import React from 'react';
import { cn } from '@/utils';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-ink-700 mb-1.5">
            {label}
            {props.required && <span className="text-terracotta-500 ml-1">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          className={cn(
            'w-full px-3.5 py-2.5 text-sm bg-white/95 border rounded-xl text-ink-900 placeholder:text-ink-500/70 transition-all duration-200 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-terracotta-400 focus:border-terracotta-400',
            'disabled:bg-parchment-200/60 disabled:text-ink-500 disabled:cursor-not-allowed',
            error ? 'border-red-600 focus:ring-red-400' : 'border-parchment-300 hover:border-parchment-400',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-ink-500">{helperText}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
