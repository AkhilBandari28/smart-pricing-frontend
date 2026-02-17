import { 
  Brain, 
  Scale, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Equal,
  Sparkles
} from 'lucide-react';
import { cn } from '../../utils/helpers';
import { formatCurrency } from '../../utils/helpers';

/**
 * DecisionComparisonCard - Compare AI vs Rule-based decisions side by side
 * 
 * @param {Object} props
 * @param {Object} props.ruleDecision - Rule-based decision data
 * @param {Object} props.aiDecision - AI decision data
 * @param {boolean} props.showComparison - Whether to show the comparison
 */
const DecisionComparisonCard = ({ 
  ruleDecision, 
  aiDecision,
  showComparison = true 
}) => {
  if (!showComparison || (!ruleDecision && !aiDecision)) {
    return null;
  }

  // Helper to safely get status string
  const getStatusString = (status) => {
    if (!status) return 'PENDING';
    if (typeof status === 'string') return status.toUpperCase();
    if (typeof status === 'object') {
      const s = status.status || status.decision || status.type;
      return typeof s === 'string' ? s.toUpperCase() : 'PENDING';
    }
    return 'PENDING';
  };

  const getStatusConfig = (status) => {
    const normalizedStatus = getStatusString(status);
    switch (normalizedStatus) {
      case 'ACCEPTED':
        return {
          icon: CheckCircle,
          label: 'Accepted',
          color: 'text-emerald-500',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30'
        };
      case 'REJECTED':
        return {
          icon: XCircle,
          label: 'Rejected',
          color: 'text-rose-500',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30'
        };
      case 'COUNTERED':
      case 'COUNTER':
        return {
          icon: RefreshCw,
          label: 'Counter',
          color: 'text-amber-500',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/30'
        };
      default:
        return {
          icon: Scale,
          label: 'Pending',
          color: 'text-blue-500',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30'
        };
    }
  };

  const ruleConfig = ruleDecision ? getStatusConfig(ruleDecision.status) : null;
  const aiConfig = aiDecision ? getStatusConfig(aiDecision.status) : null;

  // Determine which is "better" for the customer
  const getComparisonResult = () => {
    if (!ruleDecision || !aiDecision) return null;

    const ruleStatus = getStatusString(ruleDecision.status);
    const aiStatus = getStatusString(aiDecision.status);

    // Priority: ACCEPTED > COUNTERED > REJECTED
    const statusPriority = { 'ACCEPTED': 3, 'COUNTERED': 2, 'COUNTER': 2, 'REJECTED': 1 };
    
    const rulePriority = statusPriority[ruleStatus] || 0;
    const aiPriority = statusPriority[aiStatus] || 0;

    if (aiPriority > rulePriority) {
      return { winner: 'AI', icon: TrendingUp, color: 'text-violet-500', message: 'AI gave a better outcome!' };
    } else if (rulePriority > aiPriority) {
      return { winner: 'RULE', icon: TrendingDown, color: 'text-slate-500', message: 'Rule-based was more favorable' };
    } else {
      // Same status, compare prices if countered
      if (aiStatus === 'COUNTERED' || aiStatus === 'COUNTER') {
        const aiCounter = aiDecision.counterPrice || aiDecision.finalPrice || 0;
        const ruleCounter = ruleDecision.counterPrice || ruleDecision.finalPrice || 0;
        
        if (aiCounter < ruleCounter) {
          return { winner: 'AI', icon: TrendingUp, color: 'text-violet-500', message: 'AI offered a lower counter price!' };
        } else if (ruleCounter < aiCounter) {
          return { winner: 'RULE', icon: TrendingDown, color: 'text-slate-500', message: 'Rule-based had a lower counter' };
        }
      }
      return { winner: 'TIE', icon: Equal, color: 'text-blue-500', message: 'Both decisions are equivalent' };
    }
  };

  const comparison = getComparisonResult();

  const DecisionCard = ({ decision, config, type, icon: TypeIcon }) => {
    if (!decision || !config) {
      return (
        <div className="flex-1 p-4 bg-surface-100 dark:bg-primary-800/50 rounded-xl border border-surface-200 dark:border-primary-700">
          <div className="flex items-center gap-2 mb-3">
            <TypeIcon className="w-5 h-5 text-surface-400" />
            <span className="font-medium text-surface-400">{type}</span>
          </div>
          <p className="text-sm text-surface-500">No decision available</p>
        </div>
      );
    }

    const StatusIcon = config.icon;
    const counterPrice = decision.counterPrice || decision.finalPrice || decision.suggestedPrice;

    return (
      <div className={cn(
        "flex-1 p-4 rounded-xl border transition-all",
        config.bg,
        config.border
      )}>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TypeIcon className={cn("w-5 h-5", type === 'AI' ? 'text-violet-500' : 'text-slate-500')} />
            <span className="font-medium text-primary-900 dark:text-surface-100">{type}</span>
          </div>
          <div className={cn(
            "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
            config.bg,
            config.color
          )}>
            <StatusIcon className="w-3 h-3" />
            {config.label}
          </div>
        </div>

        {/* Decision Details */}
        <div className="space-y-2">
          {decision.offeredPrice && (
            <div className="flex justify-between text-sm">
              <span className="text-surface-500">Offered:</span>
              <span className="font-medium text-primary-900 dark:text-surface-100">
                {formatCurrency(decision.offeredPrice)}
              </span>
            </div>
          )}
          
          {counterPrice && (getStatusString(decision.status) === 'COUNTERED' || getStatusString(decision.status) === 'COUNTER') && (
            <div className="flex justify-between text-sm">
              <span className="text-surface-500">Counter:</span>
              <span className={cn("font-medium", config.color)}>
                {formatCurrency(counterPrice)}
              </span>
            </div>
          )}

          {decision.confidence && (
            <div className="flex justify-between text-sm">
              <span className="text-surface-500">Confidence:</span>
              <span className="font-medium text-primary-900 dark:text-surface-100">
                {typeof decision.confidence === 'number' 
                  ? `${decision.confidence <= 1 ? Math.round(decision.confidence * 100) : Math.round(decision.confidence)}%`
                  : decision.confidence}
              </span>
            </div>
          )}
        </div>

        {/* Message */}
        {decision.message && (
          <p className="mt-3 text-xs text-surface-500 line-clamp-2">
            {decision.message}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="bg-surface-50 dark:bg-primary-900/50 rounded-xl border border-surface-200 dark:border-primary-700 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-slate-500/10 to-violet-500/10 border-b border-surface-200 dark:border-primary-700">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-primary-900 dark:text-surface-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-500" />
            Decision Comparison
          </h4>
          {comparison && (
            <div className={cn(
              "flex items-center gap-1.5 text-xs font-medium",
              comparison.color
            )}>
              <comparison.icon className="w-3.5 h-3.5" />
              {comparison.message}
            </div>
          )}
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <DecisionCard 
            decision={ruleDecision} 
            config={ruleConfig}
            type="Rule-Based"
            icon={Scale}
          />
          
          {/* VS Divider */}
          <div className="flex sm:flex-col items-center justify-center">
            <div className="w-full sm:w-px h-px sm:h-full bg-surface-300 dark:bg-primary-600" />
            <span className="px-3 py-1 text-xs font-bold text-surface-400 bg-surface-50 dark:bg-primary-900/50">
              VS
            </span>
            <div className="w-full sm:w-px h-px sm:h-full bg-surface-300 dark:bg-primary-600" />
          </div>

          <DecisionCard 
            decision={aiDecision} 
            config={aiConfig}
            type="AI-Powered"
            icon={Brain}
          />
        </div>
      </div>

      {/* Footer Insight */}
      <div className="px-4 py-3 bg-surface-100/50 dark:bg-primary-800/30 border-t border-surface-200 dark:border-primary-700">
        <p className="text-xs text-surface-500 text-center">
          💡 AI decisions consider trust score, market conditions, and negotiation history
        </p>
      </div>
    </div>
  );
};

export default DecisionComparisonCard;