import { 
  Brain, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../utils/helpers';
import { AiConfidenceBar } from './AiConfidenceIndicator';

/**
 * AiExplanationPanel - Displays AI decision explanations in a user-friendly format
 */
const AiExplanationPanel = ({
  decision,
  explanation,
  confidence,
  attemptNumber,
  onViewDetails,
  className,
}) => {
  const normalizedDecision = decision?.toUpperCase() || 'PENDING';

  const decisionConfig = {
    ACCEPTED: {
      icon: CheckCircle,
      label: 'Accepted',
      emoji: '✅',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      textColor: 'text-emerald-500',
      badgeBg: 'bg-emerald-500',
      description: 'AI approved this offer'
    },
    REJECTED: {
      icon: XCircle,
      label: 'Rejected',
      emoji: '❌',
      bgColor: 'bg-rose-500/10',
      borderColor: 'border-rose-500/30',
      textColor: 'text-rose-500',
      badgeBg: 'bg-rose-500',
      description: 'AI declined this offer'
    },
    COUNTERED: {
      icon: RefreshCw,
      label: 'Counter Offer',
      emoji: '💡',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      textColor: 'text-amber-500',
      badgeBg: 'bg-amber-500',
      description: 'AI suggests a different price'
    },
    COUNTER: {
      icon: RefreshCw,
      label: 'Counter Offer',
      emoji: '💡',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      textColor: 'text-amber-500',
      badgeBg: 'bg-amber-500',
      description: 'AI suggests a different price'
    },
    PENDING: {
      icon: Brain,
      label: 'Processing',
      emoji: '⏳',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      textColor: 'text-blue-500',
      badgeBg: 'bg-blue-500',
      description: 'AI is evaluating your offer'
    }
  };

  const config = decisionConfig[normalizedDecision] || decisionConfig.PENDING;
  const DecisionIcon = config.icon;

  // Normalize confidence to 0-1 range
  const normalizedConfidence = confidence !== undefined 
    ? (confidence > 1 ? confidence / 100 : confidence)
    : null;

  return (
    <div 
      className={cn(
        "rounded-xl border overflow-hidden transition-all",
        config.bgColor,
        config.borderColor,
        className
      )}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-inherit flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center",
            config.bgColor
          )}>
            <Brain className="w-4 h-4 text-violet-500" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-primary-900 dark:text-surface-100 flex items-center gap-1.5">
              <span>🤖</span>
              AI Decision Insight
            </h4>
            {attemptNumber && (
              <p className="text-xs text-surface-500">
                Attempt #{attemptNumber}
              </p>
            )}
          </div>
        </div>

        {/* Decision Badge */}
        <div className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-white text-xs font-medium",
          config.badgeBg
        )}>
          <DecisionIcon className="w-3.5 h-3.5" />
          <span>{config.label}</span>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-4 space-y-4">
        {/* Explanation Text */}
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-surface-600 dark:text-surface-300 leading-relaxed">
              {explanation || config.description}
            </p>
          </div>
        </div>

        {/* Confidence Bar - Using AiConfidenceBar component */}
        {normalizedConfidence !== null && (
          <div className="pt-2 border-t border-surface-200 dark:border-primary-700">
            <AiConfidenceBar confidence={normalizedConfidence} />
          </div>
        )}

        {/* View Details Button */}
        {onViewDetails && (
          <button
            onClick={onViewDetails}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 mt-2
                     bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30
                     rounded-lg text-sm font-medium text-violet-600 dark:text-violet-400
                     transition-colors group"
          >
            <Brain className="w-4 h-4" />
            <span>How did AI decide?</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 bg-surface-100/50 dark:bg-primary-800/30 border-t border-surface-200 dark:border-primary-700">
        <p className="text-xs text-surface-500 text-center flex items-center justify-center gap-1">
          <Brain className="w-3 h-3" />
          Powered by AI-driven pricing intelligence
        </p>
      </div>
    </div>
  );
};

export default AiExplanationPanel;