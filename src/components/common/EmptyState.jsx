import { cn } from '../../utils/helpers';
import Button from './Button';

const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  secondaryAction,
  secondaryActionLabel,
  className = '',
}) => {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center py-12 px-4 text-center',
      className
    )}>
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-primary-800 
                       flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-surface-400 dark:text-surface-500" />
        </div>
      )}
      
      {title && (
        <h3 className="text-lg font-display font-semibold text-primary-900 dark:text-surface-100 mb-2">
          {title}
        </h3>
      )}
      
      {description && (
        <p className="text-surface-500 dark:text-surface-400 max-w-md mb-6">
          {description}
        </p>
      )}
      
      {(action || secondaryAction) && (
        <div className="flex items-center gap-3">
          {secondaryAction && (
            <Button variant="secondary" onClick={secondaryAction}>
              {secondaryActionLabel}
            </Button>
          )}
          {action && (
            <Button onClick={action}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
