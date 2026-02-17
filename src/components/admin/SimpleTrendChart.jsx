import { useState } from 'react';
import { cn } from '../../utils/helpers';

const SimpleTrendChart = ({ data, height = 200 }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-surface-500">
        No data available
      </div>
    );
  }

  const totals = data.map(d => (d.accept || 0) + (d.counter || 0) + (d.reject || 0));
  const maxTotal = Math.max(...totals);
  const barWidth = Math.max(20, Math.min(60, (800 / data.length) - 8));

  return (
    <div className="relative">
      <div className="flex items-end justify-between gap-2 px-4" style={{ height: `${height}px` }}>
        {data.map((day, index) => {
          const total = (day.accept || 0) + (day.counter || 0) + (day.reject || 0);
          const acceptHeight = total > 0 ? ((day.accept || 0) / maxTotal) * height : 0;
          const counterHeight = total > 0 ? ((day.counter || 0) / maxTotal) * height : 0;
          const rejectHeight = total > 0 ? ((day.reject || 0) / maxTotal) * height : 0;
          const isHovered = hoveredIndex === index;

          return (
            <div
              key={index}
              className="flex flex-col items-center relative group"
              style={{ width: `${barWidth}px` }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div className={cn(
                "w-full flex flex-col-reverse rounded-t transition-all",
                isHovered && "opacity-90"
              )}>
                <div 
                  className="bg-emerald-500 rounded-t transition-all"
                  style={{ height: `${acceptHeight}px` }}
                />
                <div 
                  className="bg-amber-500 transition-all"
                  style={{ height: `${counterHeight}px` }}
                />
                <div 
                  className="bg-rose-500 rounded-t transition-all"
                  style={{ height: `${rejectHeight}px` }}
                />
              </div>

              {isHovered && (
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-10">
                  <div className="bg-primary-900 text-white text-xs rounded-lg p-3 shadow-xl whitespace-nowrap">
                    <p className="font-semibold border-b border-white/20 pb-1 mb-2">{day.date}</p>
                    <div className="space-y-1">
                      <div className="flex justify-between gap-4">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 bg-emerald-500 rounded-full" />Accept
                        </span>
                        <span className="font-medium">{day.accept || 0}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 bg-amber-500 rounded-full" />Counter
                        </span>
                        <span className="font-medium">{day.counter || 0}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 bg-rose-500 rounded-full" />Reject
                        </span>
                        <span className="font-medium">{day.reject || 0}</span>
                      </div>
                      <div className="border-t border-white/20 pt-1 mt-1">
                        <div className="flex justify-between gap-4">
                          <span>Total</span>
                          <span className="font-medium">{total}</span>
                        </div>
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
        })}
      </div>

      <div className="flex justify-between px-4 mt-2">
        {data.map((day, index) => (
          <div 
            key={index} 
            className="text-xs text-surface-500 text-center"
            style={{ width: `${barWidth}px` }}
          >
            {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-surface-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded" />
          <span className="text-xs text-surface-400">Accept</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-500 rounded" />
          <span className="text-xs text-surface-400">Counter</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-rose-500 rounded" />
          <span className="text-xs text-surface-400">Reject</span>
        </div>
      </div>
    </div>
  );
};

export default SimpleTrendChart;