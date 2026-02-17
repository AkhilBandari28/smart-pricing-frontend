import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/helpers';

// Full page loading spinner
export const PageLoader = ({ message = 'Loading...' }) => (
  <div className="fixed inset-0 bg-surface-50/80 dark:bg-primary-950/80 
                  backdrop-blur-sm z-50 flex items-center justify-center">
    <div className="text-center">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-accent-200 dark:border-accent-900 
                        rounded-full animate-spin border-t-accent-500" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 bg-accent-500 rounded-full animate-pulse" />
        </div>
      </div>
      <p className="mt-4 text-primary-600 dark:text-primary-400 font-medium">
        {message}
      </p>
    </div>
  </div>
);

// Inline loading spinner
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };

  return (
    <Loader2 className={cn(sizes[size], 'animate-spin text-accent-500', className)} />
  );
};

// Loading state for buttons/inline
export const LoadingDots = () => (
  <span className="inline-flex gap-1">
    <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
    <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
    <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
  </span>
);

// Skeleton components for loading states
export const Skeleton = ({ className = '', ...props }) => (
  <div className={cn('skeleton h-4', className)} {...props} />
);

export const SkeletonText = ({ lines = 3, className = '' }) => (
  <div className={cn('space-y-2', className)}>
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton 
        key={i} 
        className={cn('h-4', i === lines - 1 && 'w-3/4')} 
      />
    ))}
  </div>
);

export const SkeletonCard = ({ className = '' }) => (
  <div className={cn('card p-6 space-y-4', className)}>
    <Skeleton className="h-48 rounded-xl" />
    <Skeleton className="h-6 w-3/4" />
    <Skeleton className="h-4 w-1/2" />
    <div className="flex gap-2">
      <Skeleton className="h-10 w-24" />
      <Skeleton className="h-10 w-24" />
    </div>
  </div>
);

export const SkeletonTable = ({ rows = 5, columns = 4 }) => (
  <div className="table-container">
    <table className="table">
      <thead>
        <tr>
          {Array.from({ length: columns }).map((_, i) => (
            <th key={i}>
              <Skeleton className="h-4 w-20" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <tr key={rowIdx}>
            {Array.from({ length: columns }).map((_, colIdx) => (
              <td key={colIdx}>
                <Skeleton className="h-4 w-24" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const SkeletonProductCard = () => (
  <div className="card overflow-hidden">
    <Skeleton className="h-48 w-full rounded-none" />
    <div className="p-4 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  </div>
);

export const SkeletonStatCard = () => (
  <div className="stat-card">
    <div className="flex items-center justify-between mb-4">
      <Skeleton className="h-10 w-10 rounded-xl" />
      <Skeleton className="h-6 w-16" />
    </div>
    <Skeleton className="h-8 w-24 mb-2" />
    <Skeleton className="h-4 w-32" />
  </div>
);

export default Skeleton;
