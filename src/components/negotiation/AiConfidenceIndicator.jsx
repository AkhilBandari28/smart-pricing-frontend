import { useState } from 'react';
import { 
  Target,
  Brain,
  Info,
  CheckCircle,
  XCircle,
  RefreshCw,
  HelpCircle,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Shield
} from 'lucide-react';
import { cn } from '../../utils/helpers';

/**
 * ============================================================================
 * AiConfidenceIndicator v3.0 - Executive-Friendly AI Explainability
 * ============================================================================
 * 
 * IMPROVEMENTS IN v3.0:
 * 1. Enhanced tooltips with plain-language explanations
 * 2. Executive-friendly UI with outcome-focused messaging
 * 3. Two A/B testing variants (variantA and variantB)
 * 4. Expandable "Learn More" section for curious users
 * 5. Visual metaphors (thumbs up/down) instead of raw percentages
 * 6. Actionable recommendations based on decision type
 * 
 * @param {Object} props
 * @param {number} props.confidence - AI confidence score (0-1 or 0-100)
 * @param {number} props.basePrice - Original/list price of the product
 * @param {number} props.offeredPrice - User's offered price
 * @param {string} props.decision - Decision type: 'ACCEPTED' | 'REJECTED' | 'COUNTER'
 * @param {number} [props.counterPrice] - Counter offer price (if decision is COUNTER)
 * @param {boolean} [props.showDetails] - Whether to show expanded details
 * @param {string} [props.size] - Size variant: 'sm' | 'md' | 'lg'
 * @param {string} [props.variant] - Layout variant: 'default' | 'executive' | 'variantA' | 'variantB'
 * @param {string} [props.className] - Additional CSS classes
 */
const AiConfidenceIndicator = ({ 
  confidence = 0, 
  basePrice = 0,
  offeredPrice = 0,
  decision = 'PENDING',
  counterPrice,
  showDetails = true,
  size = 'md',
  variant = 'default',
  className 
}) => {
  const [showTooltip, setShowTooltip] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // ============================================================================
  // CALCULATIONS
  // ============================================================================
  
  const normalizedConfidence = confidence > 1 
    ? Math.max(0, Math.min(1, confidence / 100)) 
    : Math.max(0, Math.min(1, confidence));
  const confidencePercent = Math.round(normalizedConfidence * 100);

  const offerQuality = basePrice > 0 
    ? Math.round((offeredPrice / basePrice) * 100) 
    : 0;

  const getDecisionString = (dec) => {
    if (!dec) return 'PENDING';
    if (typeof dec === 'string') return dec.toUpperCase();
    if (typeof dec === 'object') {
      const s = dec.status || dec.decision || dec.type;
      return typeof s === 'string' ? s.toUpperCase() : 'PENDING';
    }
    return 'PENDING';
  };
  
  const normalizedDecision = getDecisionString(decision);

  // ============================================================================
  // ENHANCED TOOLTIP CONTENT (Plain Language)
  // ============================================================================
  
  const getTooltipContent = () => {
    return {
      offerQuality: {
        title: "What does this number mean?",
        simple: `Your offer is ${offerQuality}% of the asking price.`,
        example: offerQuality >= 85 
          ? "That's like offering $85 on a $100 item — a competitive offer!"
          : offerQuality >= 70
          ? "That's like offering $70 on a $100 item — room for negotiation."
          : "That's like offering $50 on a $100 item — consider going higher.",
        tip: offerQuality >= 85
          ? "You're in the sweet spot for acceptance."
          : "Higher offers have better acceptance rates."
      },
      decisionConfidence: {
        title: "Why can a rejection have high confidence?",
        simple: "This shows how certain the AI is about its decision — not how good your offer is.",
        // KEY CLARIFICATION for users
        keyInsight: normalizedDecision === 'REJECTED' && confidencePercent >= 80
          ? "⚠️ High confidence on a rejection means the AI is very sure your offer is too low. It's NOT saying your offer was close to being accepted."
          : normalizedDecision === 'ACCEPTED' && confidencePercent >= 80
          ? "✅ High confidence on acceptance means the AI is very sure this is a fair deal for both sides."
          : "The AI is analyzing your offer against market data, your history, and pricing rules.",
        analogy: "Think of it like a weather forecast: 90% chance of rain doesn't mean it's good weather — it means we're confident it will rain."
      }
    };
  };

  const tooltips = getTooltipContent();

  // ============================================================================
  // EXECUTIVE-FRIENDLY MESSAGING
  // ============================================================================
  
  const getExecutiveSummary = () => {
    const discount = 100 - offerQuality;
    
    switch (normalizedDecision) {
      case 'ACCEPTED':
        return {
          headline: "Deal Approved",
          subheadline: `${discount}% discount accepted`,
          icon: ThumbsUp,
          color: 'emerald',
          recommendation: "Proceed to checkout to complete your purchase.",
          bottomLine: `You're saving ${discount}% off the list price.`
        };
      case 'REJECTED':
        return {
          headline: "Offer Not Accepted",
          subheadline: `${discount}% discount is outside acceptable range`,
          icon: ThumbsDown,
          color: 'rose',
          recommendation: offerQuality < 70 
            ? `Consider offering at least ${Math.round(basePrice * 0.85)} (85% of list price) for better chances.`
            : `Try increasing your offer by ${Math.round(basePrice * 0.90 - offeredPrice)} to reach 90% of list price.`,
          bottomLine: "Your offer was too far below our minimum threshold."
        };
      case 'COUNTER':
      case 'COUNTERED':
        const counterDiscount = counterPrice ? Math.round((1 - counterPrice / basePrice) * 100) : 0;
        return {
          headline: "Counter Offer Proposed",
          subheadline: `We can meet you at ${counterDiscount}% discount`,
          icon: RefreshCw,
          color: 'amber',
          recommendation: `Accept the counter offer of $${counterPrice?.toLocaleString()} or submit a new offer.`,
          bottomLine: `This represents a middle ground between your offer and our minimum.`
        };
      default:
        return {
          headline: "Analyzing Your Offer",
          subheadline: "Please wait while we evaluate",
          icon: Brain,
          color: 'blue',
          recommendation: "Your offer is being processed.",
          bottomLine: "Results will appear shortly."
        };
    }
  };

  const executive = getExecutiveSummary();
  const ExecutiveIcon = executive.icon;

  // ============================================================================
  // OFFER QUALITY CONFIG
  // ============================================================================
  
  const getOfferQualityConfig = () => {
    if (offerQuality >= 95) {
      return {
        label: 'Excellent',
        rating: '★★★★★',
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-500',
        bgLight: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/30',
        message: 'Very likely to be accepted'
      };
    }
    if (offerQuality >= 85) {
      return {
        label: 'Good',
        rating: '★★★★☆',
        color: 'text-blue-500',
        bgColor: 'bg-blue-500',
        bgLight: 'bg-blue-500/10',
        borderColor: 'border-blue-500/30',
        message: 'Good chance of acceptance'
      };
    }
    if (offerQuality >= 70) {
      return {
        label: 'Fair',
        rating: '★★★☆☆',
        color: 'text-amber-500',
        bgColor: 'bg-amber-500',
        bgLight: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30',
        message: 'May receive counter offer'
      };
    }
    if (offerQuality >= 50) {
      return {
        label: 'Low',
        rating: '★★☆☆☆',
        color: 'text-orange-500',
        bgColor: 'bg-orange-500',
        bgLight: 'bg-orange-500/10',
        borderColor: 'border-orange-500/30',
        message: 'Likely to be declined'
      };
    }
    return {
      label: 'Very Low',
      rating: '★☆☆☆☆',
      color: 'text-rose-500',
      bgColor: 'bg-rose-500',
      bgLight: 'bg-rose-500/10',
      borderColor: 'border-rose-500/30',
      message: 'Will likely be declined'
    };
  };

  const offerConfig = getOfferQualityConfig();

  // ============================================================================
  // DECISION CONFIG
  // ============================================================================
  
  const getDecisionConfig = () => {
    switch (normalizedDecision) {
      case 'ACCEPTED':
        return {
          icon: CheckCircle,
          label: 'Accepted',
          color: 'text-emerald-500',
          bgLight: 'bg-emerald-500/10',
          borderColor: 'border-emerald-500/30'
        };
      case 'REJECTED':
        return {
          icon: XCircle,
          label: 'Declined',
          color: 'text-rose-500',
          bgLight: 'bg-rose-500/10',
          borderColor: 'border-rose-500/30'
        };
      case 'COUNTER':
      case 'COUNTERED':
        return {
          icon: RefreshCw,
          label: 'Counter Offer',
          color: 'text-amber-500',
          bgLight: 'bg-amber-500/10',
          borderColor: 'border-amber-500/30'
        };
      default:
        return {
          icon: HelpCircle,
          label: 'Pending',
          color: 'text-blue-500',
          bgLight: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30'
        };
    }
  };

  const decisionConfig = getDecisionConfig();
  const DecisionIcon = decisionConfig.icon;

  // ============================================================================
  // ENHANCED TOOLTIP COMPONENT
  // ============================================================================
  
  const EnhancedTooltip = ({ id, content }) => {
    if (showTooltip !== id) return null;
    
    return (
      <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-3 w-80 p-4 
                     bg-white dark:bg-primary-800 rounded-xl shadow-2xl border
                     border-surface-200 dark:border-primary-700 text-left">
        <div className="space-y-3">
          <h4 className="font-semibold text-primary-900 dark:text-surface-100 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            {content.title}
          </h4>
          
          <p className="text-sm text-primary-700 dark:text-surface-300">
            {content.simple}
          </p>
          
          {content.example && (
            <p className="text-xs text-surface-500 dark:text-surface-400 italic">
              {content.example}
            </p>
          )}
          
          {content.keyInsight && (
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <p className="text-xs text-amber-800 dark:text-amber-200">
                {content.keyInsight}
              </p>
            </div>
          )}
          
          {content.analogy && (
            <p className="text-xs text-surface-500 dark:text-surface-400">
              💡 {content.analogy}
            </p>
          )}
          
          {content.tip && (
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Tip: {content.tip}
            </p>
          )}
        </div>
        
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent 
                       border-t-white dark:border-t-primary-800" />
      </div>
    );
  };

  // ============================================================================
  // VARIANT A: Visual Metaphor Design (Uses icons instead of percentages)
  // ============================================================================
  
  if (variant === 'variantA') {
    return (
      <div className={cn(
        "rounded-xl border bg-white dark:bg-primary-800/50 overflow-hidden",
        "border-surface-200 dark:border-primary-700",
        className
      )}>
        {/* Decision Header with Visual Metaphor */}
        <div className={cn("px-5 py-4 border-b border-surface-200 dark:border-primary-700", decisionConfig.bgLight)}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center",
                normalizedDecision === 'ACCEPTED' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                normalizedDecision === 'REJECTED' ? 'bg-rose-100 dark:bg-rose-900/30' :
                'bg-amber-100 dark:bg-amber-900/30'
              )}>
                {normalizedDecision === 'ACCEPTED' ? (
                  <ThumbsUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                ) : normalizedDecision === 'REJECTED' ? (
                  <ThumbsDown className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                ) : (
                  <RefreshCw className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                )}
              </div>
              <div>
                <h3 className={cn("font-bold text-lg", decisionConfig.color)}>
                  {executive.headline}
                </h3>
                <p className="text-sm text-surface-500 dark:text-surface-400">
                  {executive.subheadline}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Rating System */}
        <div className="p-5 space-y-4">
          {/* Offer Strength - Stars Rating */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-primary-900/30">
            <div className="flex items-center gap-3">
              <Target className={cn("w-5 h-5", offerConfig.color)} />
              <div>
                <p className="text-sm font-medium text-primary-900 dark:text-surface-100">
                  Offer Strength
                </p>
                <p className="text-xs text-surface-500">{offerQuality}% of asking price</p>
              </div>
            </div>
            <div className="text-right">
              <p className={cn("text-lg", offerConfig.color)}>{offerConfig.rating}</p>
              <p className={cn("text-xs font-medium", offerConfig.color)}>{offerConfig.label}</p>
            </div>
          </div>

          {/* AI Certainty - Simple Text */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-primary-900/30">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-violet-500" />
              <div>
                <p className="text-sm font-medium text-primary-900 dark:text-surface-100">
                  Decision Reliability
                </p>
                <p className="text-xs text-surface-500">How certain we are</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-violet-500">
                {confidencePercent >= 85 ? 'Very High' : confidencePercent >= 60 ? 'High' : 'Moderate'}
              </p>
              <p className="text-xs text-violet-500">
                {confidencePercent >= 85 ? 'Highly reliable' : confidencePercent >= 60 ? 'Reliable' : 'Less certain'}
              </p>
            </div>
          </div>

          {/* Recommendation Box */}
          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Recommended Action
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  {executive.recommendation}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // VARIANT B: Progress-Based Design (Emphasizes what user can control)
  // ============================================================================
  
  if (variant === 'variantB') {
    const acceptanceThreshold = 85;
    const distanceToAcceptance = Math.max(0, acceptanceThreshold - offerQuality);
    const amountNeeded = Math.round(basePrice * (acceptanceThreshold / 100) - offeredPrice);
    
    return (
      <div className={cn(
        "rounded-xl border bg-white dark:bg-primary-800/50 overflow-hidden",
        "border-surface-200 dark:border-primary-700",
        className
      )}>
        {/* Status Banner */}
        <div className={cn(
          "px-5 py-3 flex items-center justify-between",
          normalizedDecision === 'ACCEPTED' ? 'bg-emerald-500' :
          normalizedDecision === 'REJECTED' ? 'bg-rose-500' :
          'bg-amber-500'
        )}>
          <div className="flex items-center gap-2 text-white">
            <DecisionIcon className="w-5 h-5" />
            <span className="font-semibold">{executive.headline}</span>
          </div>
          {counterPrice && (
            <span className="text-white/90 text-sm">
              Counter: ${counterPrice.toLocaleString()}
            </span>
          )}
        </div>

        <div className="p-5 space-y-5">
          {/* Your Offer Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-primary-900 dark:text-surface-100">
                Your Offer vs. Acceptance Zone
              </span>
              <span className={cn("text-sm font-bold", offerConfig.color)}>
                {offerQuality}%
              </span>
            </div>
            
            {/* Progress Track with Zones */}
            <div className="relative h-8 bg-surface-100 dark:bg-primary-900 rounded-full overflow-hidden">
              {/* Zone Markers */}
              <div className="absolute inset-0 flex">
                <div className="w-[50%] bg-rose-200 dark:bg-rose-900/30 border-r border-rose-300 dark:border-rose-700" />
                <div className="w-[20%] bg-amber-200 dark:bg-amber-900/30 border-r border-amber-300 dark:border-amber-700" />
                <div className="w-[15%] bg-blue-200 dark:bg-blue-900/30 border-r border-blue-300 dark:border-blue-700" />
                <div className="w-[15%] bg-emerald-200 dark:bg-emerald-900/30" />
              </div>
              
              {/* User's Position Marker */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-primary-900 dark:bg-white z-10 transition-all duration-500"
                style={{ left: `${Math.min(100, offerQuality)}%` }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary-900 dark:bg-white" />
              </div>
              
              {/* Zone Labels */}
              <div className="absolute inset-0 flex items-center text-xs font-medium">
                <span className="w-[50%] text-center text-rose-700 dark:text-rose-300">Too Low</span>
                <span className="w-[20%] text-center text-amber-700 dark:text-amber-300">Fair</span>
                <span className="w-[15%] text-center text-blue-700 dark:text-blue-300">Good</span>
                <span className="w-[15%] text-center text-emerald-700 dark:text-emerald-300">Great</span>
              </div>
            </div>
            
            {/* Distance Indicator */}
            {normalizedDecision === 'REJECTED' && distanceToAcceptance > 0 && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span className="text-surface-600 dark:text-surface-300">
                  Increase by <strong className="text-blue-500">${amountNeeded.toLocaleString()}</strong> to reach the "Good" zone
                </span>
              </div>
            )}
          </div>

          {/* AI Analysis Summary */}
          <div className="p-4 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-violet-500" />
              <span className="text-sm font-medium text-violet-900 dark:text-violet-100">
                AI Analysis ({confidencePercent}% certain)
              </span>
            </div>
            <p className="text-sm text-violet-700 dark:text-violet-300">
              {normalizedDecision === 'REJECTED' && confidencePercent >= 80 ? (
                <>Our system is <strong>very confident</strong> this offer is below our acceptable range. This doesn't mean you were close — the AI simply has strong evidence that this price point won't work.</>
              ) : normalizedDecision === 'ACCEPTED' ? (
                <>Our system is <strong>{confidencePercent >= 80 ? 'very' : 'reasonably'} confident</strong> this is a fair deal for both parties.</>
              ) : (
                <>Our system analyzed your offer and suggested a middle-ground price that works for both sides.</>
              )}
            </p>
          </div>

          {/* Bottom Line */}
          <div className="pt-3 border-t border-surface-200 dark:border-primary-700">
            <p className="text-sm text-surface-500 dark:text-surface-400 text-center">
              {executive.bottomLine}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // EXECUTIVE VARIANT (Clean, Outcome-Focused)
  // ============================================================================
  
  if (variant === 'executive') {
    return (
      <div className={cn(
        "rounded-xl border bg-white dark:bg-primary-800/50 overflow-hidden shadow-sm",
        "border-surface-200 dark:border-primary-700",
        className
      )}>
        {/* Clean Header */}
        <div className={cn(
          "px-6 py-5",
          executive.color === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-900/20' :
          executive.color === 'rose' ? 'bg-rose-50 dark:bg-rose-900/20' :
          executive.color === 'amber' ? 'bg-amber-50 dark:bg-amber-900/20' :
          'bg-blue-50 dark:bg-blue-900/20'
        )}>
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center",
              executive.color === 'emerald' ? 'bg-emerald-500' :
              executive.color === 'rose' ? 'bg-rose-500' :
              executive.color === 'amber' ? 'bg-amber-500' :
              'bg-blue-500'
            )}>
              <ExecutiveIcon className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h2 className={cn(
                "text-xl font-bold mb-1",
                executive.color === 'emerald' ? 'text-emerald-700 dark:text-emerald-300' :
                executive.color === 'rose' ? 'text-rose-700 dark:text-rose-300' :
                executive.color === 'amber' ? 'text-amber-700 dark:text-amber-300' :
                'text-blue-700 dark:text-blue-300'
              )}>
                {executive.headline}
              </h2>
              <p className="text-surface-600 dark:text-surface-400">
                {executive.subheadline}
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics - Simple 2-Column */}
        <div className="px-6 py-5 grid grid-cols-2 gap-4 border-b border-surface-200 dark:border-primary-700">
          <div className="text-center p-4 rounded-xl bg-surface-50 dark:bg-primary-900/30">
            <p className="text-xs text-surface-500 uppercase tracking-wider mb-1">Your Offer</p>
            <p className="text-2xl font-bold text-primary-900 dark:text-surface-100">
              ${offeredPrice.toLocaleString()}
            </p>
            <p className={cn("text-sm font-medium mt-1", offerConfig.color)}>
              {offerConfig.label} ({offerQuality}%)
            </p>
          </div>
          
          <div className="text-center p-4 rounded-xl bg-surface-50 dark:bg-primary-900/30">
            <p className="text-xs text-surface-500 uppercase tracking-wider mb-1">List Price</p>
            <p className="text-2xl font-bold text-primary-900 dark:text-surface-100">
              ${basePrice.toLocaleString()}
            </p>
            <p className="text-sm text-surface-500 mt-1">
              Reference Price
            </p>
          </div>
        </div>

        {/* Recommendation */}
        <div className="px-6 py-5">
          <div className="flex items-start gap-3">
            <Sparkles className={cn(
              "w-5 h-5 flex-shrink-0 mt-0.5",
              executive.color === 'emerald' ? 'text-emerald-500' :
              executive.color === 'rose' ? 'text-rose-500' :
              executive.color === 'amber' ? 'text-amber-500' :
              'text-blue-500'
            )} />
            <div>
              <p className="text-sm font-medium text-primary-900 dark:text-surface-100 mb-1">
                What This Means
              </p>
              <p className="text-sm text-surface-600 dark:text-surface-400">
                {executive.recommendation}
              </p>
            </div>
          </div>
        </div>

        {/* Expandable Technical Details */}
        {showDetails && (
          <div className="border-t border-surface-200 dark:border-primary-700">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full px-6 py-3 flex items-center justify-between text-sm text-surface-500 
                       hover:bg-surface-50 dark:hover:bg-primary-900/30 transition-colors"
            >
              <span>Technical Details</span>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            
            {isExpanded && (
              <div className="px-6 pb-5 space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-surface-100 dark:border-primary-800">
                  <span className="text-surface-500">AI Confidence Level</span>
                  <span className="font-medium text-primary-900 dark:text-surface-100">
                    {confidencePercent}% ({confidencePercent >= 85 ? 'High' : confidencePercent >= 60 ? 'Moderate' : 'Low'})
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-surface-100 dark:border-primary-800">
                  <span className="text-surface-500">Price Ratio</span>
                  <span className="font-medium text-primary-900 dark:text-surface-100">
                    {offerQuality}% of list
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-surface-500">Decision</span>
                  <span className={cn("font-medium", decisionConfig.color)}>
                    {decisionConfig.label}
                  </span>
                </div>
                
                {/* Key Clarification for Rejected with High Confidence */}
                {normalizedDecision === 'REJECTED' && confidencePercent >= 75 && (
                  <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-800 dark:text-amber-200">
                        <strong>Note:</strong> High AI confidence on a rejection means the system is certain about declining — 
                        not that your offer was close to acceptance. The AI has strong evidence this price is below our threshold.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // DEFAULT VARIANT (Original with Enhanced Tooltips)
  // ============================================================================
  
  return (
    <div className={cn(
      "rounded-xl border bg-white dark:bg-primary-800/50 overflow-hidden",
      "border-surface-200 dark:border-primary-700",
      className
    )}>
      {/* Decision Header */}
      <div className={cn(
        "px-4 py-3 border-b border-surface-200 dark:border-primary-700",
        decisionConfig.bgLight
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DecisionIcon className={cn("w-5 h-5", decisionConfig.color)} />
            <span className={cn("font-semibold", decisionConfig.color)}>
              {decisionConfig.label}
            </span>
          </div>
          {counterPrice && (normalizedDecision === 'COUNTER' || normalizedDecision === 'COUNTERED') && (
            <span className={cn("text-sm font-bold", decisionConfig.color)}>
              Counter: ${counterPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Offer Quality */}
        <div className={cn("p-4 rounded-xl border", offerConfig.bgLight, offerConfig.borderColor)}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", offerConfig.bgLight)}>
                <Target className={cn("w-5 h-5", offerConfig.color)} />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium text-primary-900 dark:text-surface-100">Offer Quality</p>
                  <div className="relative">
                    <button
                      onMouseEnter={() => setShowTooltip('offer')}
                      onMouseLeave={() => setShowTooltip(null)}
                      onClick={() => setShowTooltip(showTooltip === 'offer' ? null : 'offer')}
                      className="text-surface-400 hover:text-surface-600"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                    <EnhancedTooltip id="offer" content={tooltips.offerQuality} />
                  </div>
                </div>
                <p className="text-xs text-surface-500">% of list price</p>
              </div>
            </div>
            <div className="text-right">
              <p className={cn("text-lg font-bold", offerConfig.color)}>{offerQuality}%</p>
              <p className={cn("text-xs", offerConfig.color)}>{offerConfig.label}</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="h-2 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
              <div 
                className={cn("h-full rounded-full transition-all duration-700", offerConfig.bgColor)}
                style={{ width: `${Math.min(100, offerQuality)}%` }}
              />
            </div>
            <p className="text-xs text-surface-500">{offerConfig.message}</p>
          </div>
        </div>

        {/* Decision Certainty */}
        <div className="p-4 rounded-xl border bg-violet-500/10 border-violet-500/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-violet-500/10">
                <Brain className="w-5 h-5 text-violet-500" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium text-primary-900 dark:text-surface-100">AI Certainty</p>
                  <div className="relative">
                    <button
                      onMouseEnter={() => setShowTooltip('confidence')}
                      onMouseLeave={() => setShowTooltip(null)}
                      onClick={() => setShowTooltip(showTooltip === 'confidence' ? null : 'confidence')}
                      className="text-surface-400 hover:text-surface-600"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                    <EnhancedTooltip id="confidence" content={tooltips.decisionConfidence} />
                  </div>
                </div>
                <p className="text-xs text-surface-500">Decision reliability</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-violet-500">{confidencePercent}%</p>
              <p className="text-xs text-violet-500">
                {confidencePercent >= 85 ? 'High' : confidencePercent >= 60 ? 'Moderate' : 'Low'}
              </p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="h-2 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-700 bg-violet-500"
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
            <p className="text-xs text-surface-500">
              {confidencePercent >= 85 
                ? 'AI is highly confident in this decision' 
                : confidencePercent >= 60 
                ? 'AI has reasonable confidence'
                : 'AI has less certainty'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Key Clarification Banner for Rejected + High Confidence */}
      {normalizedDecision === 'REJECTED' && confidencePercent >= 75 && showDetails && (
        <div className="mx-4 mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-1">
                Why high confidence on a rejection?
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                High AI certainty means we're confident the rejection is correct — not that you were close. 
                Think of it like a weather forecast: 90% chance of rain means we're sure it will rain, 
                not that it might be sunny.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {showDetails && (
        <div className="px-4 py-3 bg-surface-50 dark:bg-primary-900/30 border-t border-surface-200 dark:border-primary-700">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-surface-500">
              <strong>Offer Quality</strong> shows how your price compares to list price. 
              <strong> AI Certainty</strong> shows how confident the system is about its decision.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// EXPORTS
// ============================================================================

export const AiConfidenceBadge = ({ confidence = 0, basePrice = 0, offeredPrice = 0, decision = 'PENDING', className }) => {
  const normalizedConfidence = confidence > 1 ? confidence / 100 : confidence;
  const confidencePercent = Math.round(normalizedConfidence * 100);
  const offerQuality = basePrice > 0 ? Math.round((offeredPrice / basePrice) * 100) : 0;

  const getDecisionColor = () => {
    const d = typeof decision === 'string' ? decision.toUpperCase() : 'PENDING';
    switch (d) {
      case 'ACCEPTED': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30';
      case 'REJECTED': return 'bg-rose-500/10 text-rose-500 border-rose-500/30';
      case 'COUNTER':
      case 'COUNTERED': return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
    }
  };

  return (
    <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full border", getDecisionColor(), className)}>
      <div className="flex items-center gap-1">
        <Target className="w-3.5 h-3.5" />
        <span className="text-xs font-medium">{offerQuality}%</span>
      </div>
      <div className="w-px h-3 bg-current opacity-30" />
      <div className="flex items-center gap-1">
        <Brain className="w-3.5 h-3.5" />
        <span className="text-xs font-medium">{confidencePercent}%</span>
      </div>
    </div>
  );
};

export const AiConfidenceBar = ({ confidence = 0, basePrice = 0, offeredPrice = 0, className }) => {
  const normalizedConfidence = confidence > 1 ? confidence / 100 : confidence;
  const confidencePercent = Math.round(normalizedConfidence * 100);
  const offerQuality = basePrice > 0 ? Math.round((offeredPrice / basePrice) * 100) : 0;

  const getOfferColor = () => {
    if (offerQuality >= 85) return 'bg-emerald-500';
    if (offerQuality >= 70) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <span className="text-surface-500 flex items-center gap-1"><Target className="w-3 h-3" /> Offer Quality</span>
          <span className={cn("font-medium", offerQuality >= 85 ? 'text-emerald-500' : offerQuality >= 70 ? 'text-amber-500' : 'text-rose-500')}>{offerQuality}%</span>
        </div>
        <div className="h-1.5 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
          <div className={cn("h-full rounded-full transition-all duration-500", getOfferColor())} style={{ width: `${Math.min(100, offerQuality)}%` }} />
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <span className="text-surface-500 flex items-center gap-1"><Brain className="w-3 h-3" /> AI Certainty</span>
          <span className="font-medium text-violet-500">{confidencePercent}%</span>
        </div>
        <div className="h-1.5 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500 bg-violet-500" style={{ width: `${confidencePercent}%` }} />
        </div>
      </div>
    </div>
  );
};

export default AiConfidenceIndicator;