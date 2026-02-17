import { Brain, Scale } from 'lucide-react';
import { cn } from '../../utils/helpers';

const DecisionModeToggle = ({ 
  mode = 'AI', 
  onChange, 
  disabled = false,
  className 
}) => {
  const isAI = mode === 'AI';

  return (
    <div className={cn("inline-flex items-center", className)}>
      <div className="flex items-center bg-surface-100 dark:bg-primary-800 rounded-xl p-1 gap-1">
        <button
          type="button"
          onClick={() => onChange?.('RULE')}
          disabled={disabled}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            !isAI
              ? "bg-white dark:bg-primary-700 text-primary-900 dark:text-surface-100 shadow-sm"
              : "text-surface-500 hover:text-surface-700 dark:hover:text-surface-300",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <Scale className="w-4 h-4" />
          <span>Rule-Based</span>
        </button>

        <button
          type="button"
          onClick={() => onChange?.('AI')}
          disabled={disabled}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            isAI
              ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm shadow-violet-500/25"
              : "text-surface-500 hover:text-surface-700 dark:hover:text-surface-300",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <Brain className="w-4 h-4" />
          <span>AI-Powered</span>
        </button>
      </div>

      <div className="ml-3 hidden sm:block">
        <p className="text-xs text-surface-500">
          {isAI ? "Uses ML model with trust scores" : "Uses fixed pricing rules"}
        </p>
      </div>
    </div>
  );
};

export default DecisionModeToggle;