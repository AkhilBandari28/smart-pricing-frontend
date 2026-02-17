import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/helpers';

const Input = ({
  label,
  error,
  hint,
  icon: Icon,
  type = 'text',
  className = '',
  inputClassName = '',
  required = false,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  // Render icon - handle both component references and JSX elements
  const renderIcon = () => {
    if (!Icon) return null;
    
    // If it's a function (component reference), render it
    if (typeof Icon === 'function') {
      return (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400">
          <Icon className="w-5 h-5" />
        </div>
      );
    }
    
    // Otherwise, don't render anything to avoid errors
    return null;
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-2">
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {renderIcon()}
        
        <input
          type={inputType}
          className={cn(
            'input-field',
            Icon && typeof Icon === 'function' && 'pl-12',
            isPassword && 'pr-12',
            error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20',
            inputClassName
          )}
          {...props}
        />
        
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-surface-400 
                     hover:text-primary-600 transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
      
      {error && (
        <p className="mt-1.5 text-sm text-danger-500">{error}</p>
      )}
      
      {hint && !error && (
        <p className="mt-1.5 text-sm text-surface-500">{hint}</p>
      )}
    </div>
  );
};

export default Input;