import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils';

interface LoadingProps {
  fullScreen?: boolean;
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({
  fullScreen = false,
  size = 'md',
  text,
  className,
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-9 h-9',
    lg: 'w-14 h-14',
  };

  const content = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <Loader2 className={cn('animate-spin text-terracotta-500', sizeClasses[size])} />
      {text && <p className="text-ink-600 text-sm font-medium">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-parchment-100/95">
        {content}
      </div>
    );
  }

  return content;
};

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse bg-parchment-200 rounded-xl', className)} />
);

export const RoomCardSkeleton: React.FC = () => (
  <div className="bg-parchment-50 rounded-2xl shadow-warm border border-parchment-200 overflow-hidden">
    <Skeleton className="w-full h-52 rounded-none" />
    <div className="p-6 space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <div className="flex gap-2 mt-4">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-10 w-full mt-4 rounded-full" />
    </div>
  </div>
);

export const TestimonialSkeleton: React.FC = () => (
  <div className="bg-parchment-50 rounded-2xl shadow-warm border border-parchment-200 p-6 space-y-4">
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <Skeleton className="h-4 w-2/3" />
  </div>
);

export const GallerySkeleton: React.FC = () => (
  <div className="relative overflow-hidden rounded-2xl">
    <Skeleton className="w-full aspect-[4/3]" />
  </div>
);
