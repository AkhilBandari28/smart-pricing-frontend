import { useState } from 'react';
import { 
  Brain, 
  ChevronDown, 
  ChevronUp,
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Info,
  TrendingUp,
  Shield,
  Target,
  Hash,
  DollarSign,
  Percent,
  Sparkles,
  BarChart3,
  AlertTriangle
} from 'lucide-react';
import { cn, formatCurrency } from '../../utils/helpers';

/**
 * AiExplainabilityPanel - Comprehensive AI decision explanation component
 * Shows only when decisionMode === "AI"
 */
const AiExplainabilityPanel = ({
  decision,
  confidence,
  explanation,
  metadata = {},
  decisionMode = 'AI',
  className
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Don't render if not in AI mode
  if (decisionMode !== 'AI') {
    return null;
  }

  // Normalize decision - handle string, object, or undefined
  const getDecisionString = (dec) => {
    if (!dec) return 'PENDING';
    if (typeof dec === 'string') return dec.toUpperCase();
    if (typeof dec === 'object') {
      // Handle if decision is an object with status property
      const status = dec.status || dec.decision || dec.type;
      return typeof status === 'string' ? status.toUpperCase() : 'PENDING';
    }
    return 'PENDING';
  };
  
  const normalizedDecision = getDecisionString(decision);
  // Normalize confidence to percentage
  const confidencePercent = confidence 
    ? (confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence))
    : null;

  // Decision configuration
  const decisionConfig = {
    ACCEPTED: {
      icon: CheckCircle,
      label: 'Accepted',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500',
      bgLight: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      gradient: 'from-emerald-500 to-emerald-600',
    },
    REJECTED: {
      icon: XCircle,
      label: 'Rejected',
      color: 'text-rose-500',
      bgColor: 'bg-rose-500',
      bgLight: 'bg-rose-500/10',
      borderColor: 'border-rose-500/30',
      gradient: 'from-rose-500 to-rose-600',
    },
    COUNTERED: {
      icon: RefreshCw,
      label: 'Counter Offer',
      color: 'text-amber-500',
      bgColor: 'bg-amber-500',
      bgLight: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      gradient: 'from-amber-500 to-orange-500',
    },
    COUNTER: {
      icon: RefreshCw,
      label: 'Counter Offer',
      color: 'text-amber-500',
      bgColor: 'bg-amber-500',
      bgLight: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      gradient: 'from-amber-500 to-orange-500',
    },
    PENDING: {
      icon: Brain,
      label: 'Processing',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500',
      bgLight: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      gradient: 'from-blue-500 to-blue-600',
    }
  };

  const config = decisionConfig[normalizedDecision] || decisionConfig.PENDING;
  const DecisionIcon = config.icon;

  // Get confidence level
  const getConfidenceLevel = (score) => {
    if (score >= 85) return { label: 'Very High', color: 'text-emerald-500', bg: 'bg-emerald-500' };
    if (score >= 70) return { label: 'High', color: 'text-emerald-400', bg: 'bg-emerald-400' };
    if (score >= 50) return { label: 'Medium', color: 'text-amber-500', bg: 'bg-amber-500' };
    if (score >= 30) return { label: 'Low', color: 'text-orange-500', bg: 'bg-orange-500' };
    return { label: 'Very Low', color: 'text-rose-500', bg: 'bg-rose-500' };
  };

  const confidenceLevel = confidencePercent ? getConfidenceLevel(confidencePercent) : null;

  // Decision factors from metadata
  const factors = [
    {
      icon: DollarSign,
      label: 'Base Price',
      value: metadata.basePrice ? formatCurrency(metadata.basePrice) : 'N/A',
      description: 'Original listing price'
    },
    {
      icon: Target,
      label: 'Offered Price',
      value: metadata.offeredPrice ? formatCurrency(metadata.offeredPrice) : 'N/A',
      description: 'Your submitted offer'
    },
    {
      icon: Percent,
      label: 'Price Ratio',
      value: metadata.priceRatio ? `${Math.round(metadata.priceRatio * 100)}%` : 'N/A',
      description: 'Offer as % of base price',
      highlight: metadata.priceRatio >= 0.85
    },
    {
      icon: Shield,
      label: 'Trust Score',
      value: metadata.trustScore !== undefined ? `${metadata.trustScore}/100` : 'N/A',
      description: 'Your reliability rating',
      highlight: metadata.trustScore >= 70
    },
    {
      icon: Hash,
      label: 'Attempt #',
      value: metadata.attemptNumber || 'N/A',
      description: 'Negotiation attempt number'
    }
  ];

  // Default explanation if none provided
  const displayExplanation = explanation || 
    "AI decision explanation is unavailable. The decision was made based on pricing algorithms and user trust metrics.";

  return (
    <div className={cn(
      "rounded-xl border overflow-hidden transition-all duration-300",
      "bg-gradient-to-br from-violet-500/5 via-purple-500/5 to-indigo-500/5",
      "border-violet-500/20",
      className
    )}>
      {/* Header - Always Visible */}
      <div className="p-4 sm:p-5">
        {/* AI Badge */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 
                          flex items-center justify-center shadow-lg shadow-violet-500/25">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-primary-900 dark:text-surface-100">
                AI Decision Analysis
              </h4>
              <p className="text-xs text-surface-500">Explainable AI Insights</p>
            </div>
          </div>

          {/* Expand/Collapse Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg
                     bg-violet-500/10 hover:bg-violet-500/20 
                     text-violet-600 dark:text-violet-400 text-sm font-medium
                     transition-all duration-200 group"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isExpanded ? 'Hide AI Reasoning' : 'View AI Reasoning'}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 transition-transform" />
            ) : (
              <ChevronDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
            )}
          </button>
        </div>

        {/* Section A: AI Decision Summary Card */}
        <div className={cn(
          "rounded-xl p-4 mb-4",
          config.bgLight,
          "border",
          config.borderColor
        )}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Decision Badge */}
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                `bg-gradient-to-br ${config.gradient}`,
                "shadow-lg"
              )}>
                <DecisionIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-surface-500 mb-0.5">AI Decision</p>
                <p className={cn("text-lg font-bold", config.color)}>
                  {config.label}
                </p>
              </div>
            </div>

            {/* Confidence Score */}
            {confidencePercent !== null && (
              <div className="flex-1 sm:border-l sm:border-surface-200 sm:dark:border-primary-700 sm:pl-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-surface-500 flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    AI Confidence
                  </span>
                  <span className={cn("text-sm font-bold", confidenceLevel.color)}>
                    {confidencePercent}% ({confidenceLevel.label})
                  </span>
                </div>
                <div className="h-2.5 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-700 ease-out",
                      confidenceLevel.bg
                    )}
                    style={{ width: `${confidencePercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section B: AI Explanation - Always Visible Preview */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-surface-100/50 dark:bg-primary-800/30">
          <Info className={cn("w-5 h-5 mt-0.5 flex-shrink-0", config.color)} />
          <div>
            <h5 className="text-sm font-medium text-primary-900 dark:text-surface-100 mb-1">
              Why the AI made this decision
            </h5>
            <p className={cn(
              "text-sm text-surface-600 dark:text-surface-400 leading-relaxed",
              !isExpanded && "line-clamp-2"
            )}>
              {displayExplanation}
            </p>
          </div>
        </div>
      </div>

      {/* Expandable Section */}
      <div className={cn(
        "overflow-hidden transition-all duration-500 ease-in-out",
        isExpanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
      )}>
        <div className="px-4 sm:px-5 pb-5 space-y-5">
          {/* Section C: Decision Factors Breakdown */}
          <div>
            <h5 className="text-sm font-semibold text-primary-900 dark:text-surface-100 mb-3 
                         flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-500" />
              Decision Factors Breakdown
            </h5>
            
            {/* Factors Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {factors.map((factor, index) => {
                const FactorIcon = factor.icon;
                return (
                  <div
                    key={index}
                    className={cn(
                      "p-3 rounded-xl border transition-all",
                      "bg-white dark:bg-primary-800/50",
                      factor.highlight 
                        ? "border-emerald-500/30 bg-emerald-500/5" 
                        : "border-surface-200 dark:border-primary-700"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        factor.highlight 
                          ? "bg-emerald-500/10" 
                          : "bg-violet-500/10"
                      )}>
                        <FactorIcon className={cn(
                          "w-4 h-4",
                          factor.highlight ? "text-emerald-500" : "text-violet-500"
                        )} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-surface-500 truncate">{factor.label}</p>
                        <p className={cn(
                          "font-semibold text-primary-900 dark:text-surface-100",
                          factor.highlight && "text-emerald-600 dark:text-emerald-400"
                        )}>
                          {factor.value}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-surface-400">{factor.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Model Info */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 
                        border border-violet-500/20">
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="text-sm font-medium text-primary-900 dark:text-surface-100 mb-1">
                  How AI Pricing Works
                </h5>
                <p className="text-xs text-surface-600 dark:text-surface-400 leading-relaxed">
                  Our AI analyzes multiple factors including your offer relative to the base price, 
                  your historical trust score, negotiation attempt patterns, and market dynamics 
                  to make fair pricing decisions that benefit both buyers and sellers.
                </p>
              </div>
            </div>
          </div>

          {/* Trust Score Impact Notice */}
          {metadata.trustScore !== undefined && (
            <div className={cn(
              "p-3 rounded-lg flex items-center gap-3",
              metadata.trustScore >= 70 
                ? "bg-emerald-500/10 border border-emerald-500/20" 
                : metadata.trustScore >= 40
                  ? "bg-amber-500/10 border border-amber-500/20"
                  : "bg-rose-500/10 border border-rose-500/20"
            )}>
              {metadata.trustScore >= 70 ? (
                <Shield className="w-5 h-5 text-emerald-500" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              )}
              <p className="text-xs text-surface-600 dark:text-surface-400">
                {metadata.trustScore >= 70 
                  ? "Your high trust score positively influenced this decision. Keep up the good track record!"
                  : metadata.trustScore >= 40
                    ? "Your trust score is moderate. Complete more successful transactions to improve your pricing power."
                    : "Your trust score is low. Building a better track record will unlock better pricing options."
                }
              </p>
            </div>
          )}

          {/* Transparency Footer */}
          <div className="pt-3 border-t border-surface-200 dark:border-primary-700">
            <p className="text-xs text-surface-400 text-center flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3" />
              Powered by Explainable AI • Transparent & Fair Pricing
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiExplainabilityPanel;