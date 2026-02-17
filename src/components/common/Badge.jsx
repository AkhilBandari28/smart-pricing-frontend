import { cn } from '../../utils/helpers';

const variants = {
  default: 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300',
  success: 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400',
  warning: 'bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400',
  danger: 'bg-danger-100 dark:bg-danger-900/30 text-danger-700 dark:text-danger-400',
  info: 'bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-300',
  accent: 'bg-accent-500 text-white',
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
};

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span className={cn(
          'w-1.5 h-1.5 rounded-full mr-1.5',
          variant === 'success' && 'bg-success-500',
          variant === 'warning' && 'bg-accent-500',
          variant === 'danger' && 'bg-danger-500',
          variant === 'info' && 'bg-primary-500',
          variant === 'default' && 'bg-surface-500',
          variant === 'accent' && 'bg-white',
        )} />
      )}
      {children}
    </span>
  );
};

export default Badge;
