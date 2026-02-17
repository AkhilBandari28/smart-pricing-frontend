// import { useState } from 'react';
// import { 
//   Brain, 
//   ArrowRight, 
//   RefreshCw, 
//   CheckCircle, 
//   Sparkles,
//   TrendingUp,
//   Shield,
//   Loader2,
//   DollarSign
// } from 'lucide-react';
// import { cn, formatCurrency } from '../../utils/helpers';
// import Button from '../common/Button';
// import { Card, CardContent } from '../common/Card';

// const CounterOfferCard = ({
//   userOffer,
//   counterPrice,
//   confidence = 85,
//   message,
//   attemptNumber = 1,
//   onAcceptCounter,
//   onTryAnother,
//   isAccepting = false,
//   isSubmitting = false,
// }) => {
//   const [showTryAnother, setShowTryAnother] = useState(false);
//   const [newOffer, setNewOffer] = useState(counterPrice?.toString() || '');

//   // Calculate price difference
//   const priceDifference = counterPrice - userOffer;
//   const percentageDiff = userOffer > 0 ? ((priceDifference / userOffer) * 100).toFixed(1) : 0;

//   // Get confidence styling
//   const getConfidenceConfig = (score) => {
//     if (score >= 80) return { label: 'High', color: 'text-emerald-500', bg: 'bg-emerald-500' };
//     if (score >= 50) return { label: 'Medium', color: 'text-amber-500', bg: 'bg-amber-500' };
//     return { label: 'Low', color: 'text-rose-500', bg: 'bg-rose-500' };
//   };

//   const confidenceConfig = getConfidenceConfig(confidence);

//   const handleTryAnother = () => {
//     if (showTryAnother && newOffer) {
//       onTryAnother(parseFloat(newOffer));
//       setShowTryAnother(false);
//     } else {
//       setShowTryAnother(true);
//     }
//   };

//   const handleNewOfferChange = (e) => {
//     setNewOffer(e.target.value);
//   };

//   return (
//     <Card className="border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-orange-500/5 overflow-hidden">
//       <CardContent className="p-0">
//         {/* Header */}
//         <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-6 py-4 border-b border-amber-500/20">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl 
//                           flex items-center justify-center shadow-lg shadow-amber-500/25">
//               <Brain className="w-5 h-5 text-white" />
//             </div>
//             <div>
//               <h3 className="font-semibold text-primary-900 dark:text-surface-100 flex items-center gap-2">
//                 AI Counter Offer
//                 <span className="text-xs px-2 py-0.5 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full">
//                   Attempt #{attemptNumber}
//                 </span>
//               </h3>
//               <p className="text-xs text-surface-500">Smart pricing suggestion</p>
//             </div>
//           </div>
//         </div>

//         {/* Price Comparison */}
//         <div className="p-6">
//           <div className="grid grid-cols-2 gap-4 mb-6">
//             {/* Your Offer */}
//             <div className="p-4 bg-surface-100 dark:bg-primary-800 rounded-xl">
//               <p className="text-xs text-surface-500 uppercase tracking-wider mb-1">Your Offer</p>
//               <p className="text-xl font-bold text-surface-600 dark:text-surface-300 line-through decoration-2">
//                 {formatCurrency(userOffer)}
//               </p>
//             </div>

//             {/* AI Counter */}
//             <div className="p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl 
//                           border border-amber-500/30 relative overflow-hidden">
//               <div className="absolute top-2 right-2">
//                 <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
//               </div>
//               <p className="text-xs text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">
//                 AI Suggests
//               </p>
//               <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
//                 {formatCurrency(counterPrice)}
//               </p>
//             </div>
//           </div>

//           {/* Price Difference Indicator */}
//           <div className="flex items-center justify-center gap-3 mb-6">
//             <div className="flex-1 h-px bg-surface-200 dark:bg-primary-700" />
//             <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-full">
//               <TrendingUp className="w-4 h-4 text-blue-500" />
//               <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
//                 +{formatCurrency(priceDifference)} ({percentageDiff}% higher)
//               </span>
//             </div>
//             <div className="flex-1 h-px bg-surface-200 dark:bg-primary-700" />
//           </div>

//           {/* Confidence & Message */}
//           <div className="space-y-4 mb-6">
//             {/* Confidence Bar */}
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Shield className="w-4 h-4 text-surface-400" />
//                 <span className="text-sm text-surface-600 dark:text-surface-400">AI Confidence</span>
//               </div>
//               <span className={cn("text-sm font-bold", confidenceConfig.color)}>
//                 {confidence}% ({confidenceConfig.label})
//               </span>
//             </div>
//             <div className="h-2 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
//               <div 
//                 className={cn("h-full rounded-full transition-all duration-700", confidenceConfig.bg)}
//                 style={{ width: `${confidence}%` }}
//               />
//             </div>

//             {/* Explanation */}
//             {message && (
//               <div className="p-4 bg-surface-50 dark:bg-primary-800/50 rounded-xl border border-surface-200 dark:border-primary-700">
//                 <div className="flex items-start gap-3">
//                   <Brain className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
//                   <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
//                     {message}
//                   </p>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Try Another Offer Input */}
//           {showTryAnother && (
//             <div className="mb-6 p-4 bg-surface-50 dark:bg-primary-800 rounded-xl border border-surface-200 dark:border-primary-700">
//               <label className="block text-sm font-medium text-primary-900 dark:text-surface-100 mb-2">
//                 Enter Your New Offer
//               </label>
//               <div className="relative">
//                 <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
//                 <input
//                   type="number"
//                   step="0.01"
//                   min="0"
//                   value={newOffer}
//                   onChange={handleNewOfferChange}
//                   placeholder={`Suggested: ${counterPrice}`}
//                   className="input-field pl-10"
//                   disabled={isSubmitting}
//                 />
//               </div>
//               <p className="text-xs text-surface-500 mt-2">
//                 💡 Tip: Offering closer to {formatCurrency(counterPrice)} increases your chances of acceptance
//               </p>
//             </div>
//           )}

//           {/* Action Buttons */}
//           <div className="flex flex-col sm:flex-row gap-3">
//             <Button
//               onClick={() => onAcceptCounter(counterPrice)}
//               disabled={isAccepting || isSubmitting}
//               className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 
//                        hover:to-emerald-700 shadow-lg shadow-emerald-500/25"
//             >
//               {isAccepting ? (
//                 <>
//                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                   Accepting...
//                 </>
//               ) : (
//                 <>
//                   <CheckCircle className="w-4 h-4 mr-2" />
//                   Accept {formatCurrency(counterPrice)}
//                 </>
//               )}
//             </Button>

//             <Button
//               variant="outline"
//               onClick={handleTryAnother}
//               disabled={isAccepting || isSubmitting || (showTryAnother && !newOffer)}
//               className="flex-1"
//             >
//               {isSubmitting && showTryAnother ? (
//                 <>
//                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                   Submitting...
//                 </>
//               ) : showTryAnother ? (
//                 <>
//                   <ArrowRight className="w-4 h-4 mr-2" />
//                   Submit Offer
//                 </>
//               ) : (
//                 <>
//                   <RefreshCw className="w-4 h-4 mr-2" />
//                   Try Another Offer
//                 </>
//               )}
//             </Button>
//           </div>

//           {/* Cancel Try Another */}
//           {showTryAnother && (
//             <button
//               onClick={() => setShowTryAnother(false)}
//               className="w-full mt-3 text-sm text-surface-500 hover:text-surface-700 
//                        dark:hover:text-surface-300 transition-colors"
//             >
//               Cancel
//             </button>
//           )}
//         </div>

//         {/* Footer Note */}
//         <div className="px-6 py-3 bg-surface-50 dark:bg-primary-800/30 border-t border-surface-200 dark:border-primary-700">
//           <p className="text-xs text-surface-500 text-center flex items-center justify-center gap-1">
//             <Brain className="w-3 h-3" />
//             AI pricing based on market analysis, trust score & negotiation history
//           </p>
//         </div>
//       </CardContent>
//     </Card>
//   );
// };

// export default CounterOfferCard;


// !================================================



import { useState } from 'react';
import { RefreshCw, CheckCircle, ArrowRight, Brain, TrendingDown, Sparkles, DollarSign, Loader2, Info } from 'lucide-react';
import { cn, formatCurrency } from '../../utils/helpers';
import Button from '../common/Button';

const CounterOfferCard = ({
  userOffer, counterPrice, confidence, message, attemptNumber = 1,
  onAcceptCounter, onTryAnother, isAccepting = false, isSubmitting = false,
}) => {
  const [showTryAnother, setShowTryAnother] = useState(false);
  const [newOfferAmount, setNewOfferAmount] = useState(counterPrice?.toString() || '');

  const priceDiff = counterPrice - userOffer;
  const priceDiffPercent = userOffer > 0 ? ((priceDiff / userOffer) * 100).toFixed(1) : 0;
  const confidencePercent = confidence ? (confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence)) : null;

  const getConfidenceColor = (score) => score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-rose-500';
  const getConfidenceBg = (score) => score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-rose-500';

  const handleAccept = () => onAcceptCounter?.(counterPrice);
  const handleTryAnother = (e) => {
    e.preventDefault();
    const amount = parseFloat(newOfferAmount);
    if (!isNaN(amount) && amount > 0) {
      onTryAnother?.(amount);
      setShowTryAnother(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-amber-500/5 via-orange-500/5 to-yellow-500/5 rounded-2xl border-2 border-amber-500/30 overflow-hidden">
      <div className="px-6 py-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-b border-amber-500/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="font-semibold text-primary-900 dark:text-surface-100">💡 AI Counter Offer</h3>
              <p className="text-xs text-surface-500">Attempt #{attemptNumber}</p>
            </div>
          </div>
          {confidencePercent && (
            <div className="text-right">
              <p className="text-xs text-surface-500 mb-1">AI Confidence</p>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden">
                  <div className={cn("h-full rounded-full", getConfidenceBg(confidencePercent))} style={{ width: `${confidencePercent}%` }} />
                </div>
                <span className={cn("text-sm font-bold", getConfidenceColor(confidencePercent))}>{confidencePercent}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-surface-100 dark:bg-primary-800/50 rounded-xl border border-surface-200 dark:border-primary-700">
            <p className="text-xs text-surface-500 mb-1">Your Offer</p>
            <p className="text-xl font-bold text-surface-400 line-through">{formatCurrency(userOffer)}</p>
            <p className="text-xs text-rose-500 mt-1">Not accepted</p>
          </div>
          <div className="p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl border-2 border-amber-500/30 relative">
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mb-1">AI Suggests</p>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{formatCurrency(counterPrice)}</p>
            <p className="text-xs text-surface-500 mt-1 flex items-center gap-1">
              <TrendingDown className="w-3 h-3" />+{formatCurrency(priceDiff)} ({priceDiffPercent}%)
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-surface-100/50 dark:bg-primary-800/30 rounded-xl">
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-surface-600 dark:text-surface-400">{message}</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <Button onClick={handleAccept} disabled={isAccepting || isSubmitting} className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-amber-500/25" size="lg">
            {isAccepting ? (<><Loader2 className="w-5 h-5 mr-2 animate-spin" />Processing...</>) : (<><CheckCircle className="w-5 h-5 mr-2" />Accept {formatCurrency(counterPrice)}<ArrowRight className="w-5 h-5 ml-2" /></>)}
          </Button>

          {!showTryAnother ? (
            <button onClick={() => setShowTryAnother(true)} disabled={isAccepting || isSubmitting} className="w-full py-3 text-sm font-medium text-surface-600 dark:text-surface-400 hover:text-primary-900 dark:hover:text-surface-100 transition-colors disabled:opacity-50">
              Try a different offer →
            </button>
          ) : (
            <form onSubmit={handleTryAnother} className="space-y-3">
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input type="number" step="0.01" min="0" value={newOfferAmount} onChange={(e) => setNewOfferAmount(e.target.value)} placeholder="Enter new offer" className="w-full pl-10 pr-4 py-3 bg-surface-100 dark:bg-primary-800 border border-surface-300 dark:border-primary-600 rounded-xl text-primary-900 dark:text-surface-100 placeholder-surface-400 focus:ring-2 focus:ring-amber-500 focus:border-transparent" disabled={isSubmitting} autoFocus />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting || !newOfferAmount} variant="secondary" className="flex-1">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit New Offer'}
                </Button>
                <button type="button" onClick={() => setShowTryAnother(false)} className="px-4 py-2 text-sm text-surface-500 hover:text-surface-700 dark:hover:text-surface-300 transition-colors">Cancel</button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="px-6 py-3 bg-surface-100/50 dark:bg-primary-800/30 border-t border-amber-500/20">
        <p className="text-xs text-surface-500 text-center flex items-center justify-center gap-1">
          <Info className="w-3 h-3" />Counter price is based on your trust score and market conditions
        </p>
      </div>
    </div>
  );
};

export default CounterOfferCard;