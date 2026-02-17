import { useState } from 'react';
import { cn } from '../../utils/helpers';

const HeatmapCell = ({ 
  value, 
  type, 
  priceRatio, 
  allProbabilities,
  showTooltip = true 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getBackgroundColor = () => {
    const intensity = Math.round(value * 100);
    
    switch (type) {
      case 'accept':
        if (intensity >= 70) return 'bg-emerald-500';
        if (intensity >= 50) return 'bg-emerald-400';
        if (intensity >= 30) return 'bg-emerald-300';
        if (intensity >= 15) return 'bg-emerald-200';
        return 'bg-emerald-100';
      case 'counter':
        if (intensity >= 70) return 'bg-amber-500';
        if (intensity >= 50) return 'bg-amber-400';
        if (intensity >= 30) return 'bg-amber-300';
        if (intensity >= 15) return 'bg-amber-200';
        return 'bg-amber-100';
      case 'reject':
        if (intensity >= 70) return 'bg-rose-500';
        if (intensity >= 50) return 'bg-rose-400';
        if (intensity >= 30) return 'bg-rose-300';
        if (intensity >= 15) return 'bg-rose-200';
        return 'bg-rose-100';
      default:
        return 'bg-surface-200';
    }
  };

  const getTextColor = () => {
    const intensity = Math.round(value * 100);
    if (intensity >= 50) return 'text-white';
    return 'text-surface-700 dark:text-surface-800';
  };

  const percentage = Math.round(value * 100);

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        className={cn(
          "h-12 flex items-center justify-center text-sm font-medium rounded transition-all",
          getBackgroundColor(),
          getTextColor(),
          isHovered && "ring-2 ring-offset-2 ring-primary-500 dark:ring-offset-primary-900"
        )}
      >
        {percentage}%
      </div>

      {showTooltip && isHovered && allProbabilities && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-48">
          <div className="bg-primary-900 text-white text-xs rounded-lg p-3 shadow-xl">
            <p className="font-semibold mb-2 border-b border-white/20 pb-2">
              Offer at {Math.round(priceRatio * 100)}% of base price
            </p>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Accept
                </span>
                <span className="font-medium">{Math.round(allProbabilities.accept * 100)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  Counter
                </span>
                <span className="font-medium">{Math.round(allProbabilities.counter * 100)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-rose-500 rounded-full" />
                  Reject
                </span>
                <span className="font-medium">{Math.round(allProbabilities.reject * 100)}%</span>
              </div>
            </div>
            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
              <div className="border-8 border-transparent border-t-primary-900" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeatmapCell;