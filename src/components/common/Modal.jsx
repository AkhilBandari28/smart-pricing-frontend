import { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/helpers';

const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  showClose = true,
  closeOnOverlayClick = true,
  className = '',
}) => {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-[95vw]',
  };

  // Handle escape key
  const handleEscape = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-primary-950/60 backdrop-blur-sm animate-fade-in"
        onClick={closeOnOverlayClick ? onClose : undefined}
      />
      
      {/* Modal container */}
      <div className="min-h-full flex items-center justify-center p-4">
        <div
          className={cn(
            'relative w-full bg-white dark:bg-primary-900',
            'rounded-2xl shadow-xl',
            'border border-surface-200 dark:border-primary-800',
            'animate-scale-in',
            sizes[size],
            className
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {(title || showClose) && (
            <div className="flex items-start justify-between p-6 border-b border-surface-200 dark:border-primary-800">
              <div>
                {title && (
                  <h2 className="text-xl font-display font-semibold text-primary-900 dark:text-surface-100">
                    {title}
                  </h2>
                )}
                {description && (
                  <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
                    {description}
                  </p>
                )}
              </div>
              
              {showClose && (
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-surface-500 hover:text-primary-900 
                           dark:hover:text-surface-100 hover:bg-surface-100 
                           dark:hover:bg-primary-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          )}
          
          {/* Content */}
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ModalFooter = ({ children, className = '' }) => (
  <div className={cn(
    'flex items-center justify-end gap-3 pt-4 mt-4',
    'border-t border-surface-200 dark:border-primary-800',
    className
  )}>
    {children}
  </div>
);

Modal.Footer = ModalFooter;

export default Modal;
