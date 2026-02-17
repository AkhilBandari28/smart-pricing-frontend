import { 
  Brain, 
  X, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Shield,
  TrendingUp,
  Clock,
  Users,
  BarChart3
} from 'lucide-react';
import { cn } from '../../utils/helpers';
import AiConfidenceIndicator from './AiConfidenceIndicator';

/**
 * AiExplanationModal - Full-screen modal showing detailed AI decision breakdown
 */
const AiExplanationModal = ({
  isOpen,
  onClose,
  decision,
  explanation,
  confidence,
  finalPrice,
  attemptNumber,
}) => {
  if (!isOpen) return null;

  const normalizedDecision = decision?.toUpperCase() || 'PENDING';

  const decisionConfig = {
    ACCEPTED: {
      icon: CheckCircle,
      label: 'Accepted',
      color: 'text-emerald-500',
      bgGradient: 'from-emerald-500 to-emerald-600',
      bgLight: 'bg-emerald-500/10',
    },
    REJECTED: {
      icon: XCircle,
      label: 'Rejected',
      color: 'text-rose-500',
      bgGradient: 'from-rose-500 to-rose-600',
      bgLight: 'bg-rose-500/10',
    },
    COUNTERED: {
      icon: RefreshCw,
      label: 'Counter Offer',
      color: 'text-amber-500',
      bgGradient: 'from-amber-500 to-orange-500',
      bgLight: 'bg-amber-500/10',
    },
    COUNTER: {
      icon: RefreshCw,
      label: 'Counter Offer',
      color: 'text-amber-500',
      bgGradient: 'from-amber-500 to-orange-500',
      bgLight: 'bg-amber-500/10',
    },
    PENDING: {
      icon: Clock,
      label: 'Processing',
      color: 'text-blue-500',
      bgGradient: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-500/10',
    }
  };

  const config = decisionConfig[normalizedDecision] || decisionConfig.PENDING;
  const DecisionIcon = config.icon;

  // Normalize confidence to 0-1 range
  const normalizedConfidence = confidence 
    ? (confidence > 1 ? confidence / 100 : confidence)
    : null;

  const factors = [
    { icon: BarChart3, label: 'Price Ratio', description: 'Offer vs. listing price' },
    { icon: Shield, label: 'Trust Score', description: 'Your reliability history' },
    { icon: TrendingUp, label: 'Market Value', description: 'Current demand & pricing' },
    { icon: Clock, label: 'Attempt History', description: 'Previous negotiation attempts' },
    { icon: Users, label: 'User Behavior', description: 'Historical patterns' },
  ];

  const formatCurrency = (amount) => {
    if (!amount) return null;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg mx-4 bg-white dark:bg-primary-900 rounded-2xl 
                    shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className={cn(
          "relative px-6 py-8 bg-gradient-to-r text-white",
          config.bgGradient
        )}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 
                     transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Brain className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">AI Decision Explained</h2>
              <p className="text-sm opacity-90">
                Understanding how AI evaluated your offer
              </p>
            </div>
          </div>
        </div>

        {/* Decision Badge */}
        <div className="px-6 -mt-4 relative z-10">
          <div className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold",
            "bg-white dark:bg-primary-800 shadow-lg",
            config.color
          )}>
            <DecisionIcon className="w-4 h-4" />
            {config.label}
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-6">
          {/* AI Confidence Indicator - Full Version */}
          {normalizedConfidence !== null && (
            <AiConfidenceIndicator 
              confidence={normalizedConfidence} 
              size="md"
              showDetails={true}
            />
          )}

          {/* Explanation */}
          <div className={cn("p-4 rounded-xl", config.bgLight)}>
            <div className="flex items-start gap-3">
              <Brain className={cn("w-5 h-5 mt-0.5 flex-shrink-0", config.color)} />
              <div>
                <h4 className="font-medium text-primary-900 dark:text-surface-100 mb-1">
                  Why this decision?
                </h4>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                  {explanation || `AI has ${config.label.toLowerCase()} your offer based on multiple factors.`}
                </p>
              </div>
            </div>
          </div>

          {/* Factors */}
          <div>
            <h4 className="text-sm font-medium text-primary-900 dark:text-surface-100 mb-3">
              Factors Analyzed
            </h4>
            <div className="flex flex-wrap gap-2">
              {factors.map((factor, index) => {
                const FactorIcon = factor.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 bg-surface-100 dark:bg-primary-800 
                             rounded-lg text-xs"
                    title={factor.description}
                  >
                    <FactorIcon className="w-3.5 h-3.5 text-violet-500" />
                    <span className="text-surface-600 dark:text-surface-400">{factor.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 gap-4">
            {attemptNumber && (
              <div className="p-4 bg-surface-100 dark:bg-primary-800 rounded-xl">
                <p className="text-xs text-surface-500 mb-1">Attempt Number</p>
                <p className="text-lg font-bold text-primary-900 dark:text-surface-100">
                  #{attemptNumber}
                </p>
              </div>
            )}
            {finalPrice && (
              <div className="p-4 bg-surface-100 dark:bg-primary-800 rounded-xl">
                <p className="text-xs text-surface-500 mb-1">
                  {normalizedDecision === 'COUNTERED' || normalizedDecision === 'COUNTER' 
                    ? 'Suggested Price' 
                    : 'Final Price'}
                </p>
                <p className={cn("text-lg font-bold", config.color)}>
                  {formatCurrency(finalPrice)}
                </p>
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <p className="text-xs text-blue-600 dark:text-blue-400 leading-relaxed">
              <strong>AI Transparency:</strong> This decision was made by analyzing multiple 
              data points including pricing patterns, historical negotiations, and trust metrics. 
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-surface-50 dark:bg-primary-800/50 border-t border-surface-200 dark:border-primary-700">
          <button
            onClick={onClose}
            className="w-full px-4 py-3 bg-gradient-to-r from-violet-500 to-purple-600 
                     text-white font-medium rounded-xl hover:from-violet-600 hover:to-purple-700 
                     transition-all shadow-lg shadow-violet-500/25"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiExplanationModal;