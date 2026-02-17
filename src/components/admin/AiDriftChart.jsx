import { useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { Activity, Info, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../utils/helpers';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-primary-800 border border-surface-200 dark:border-primary-700 
                    rounded-lg shadow-lg p-3 text-sm">
        <p className="font-medium text-primary-900 dark:text-surface-100 mb-2">
          {label}
        </p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 mb-1">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-surface-600 dark:text-surface-400">
              {entry.name}:
            </span>
            <span className="font-semibold text-primary-900 dark:text-surface-100">
              {entry.name === 'Price Ratio' 
                ? `${(entry.value * 100).toFixed(1)}%`
                : entry.value?.toFixed(1)
              }
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const AiDriftChart = ({ 
  avgPriceRatio = 0, 
  avgTrustScore = 0,
  driftDetected = false,
  loading = false,
  className 
}) => {
  const [showInfo, setShowInfo] = useState(false);

  const generateTrendData = () => {
    const baselinePrice = 0.85;
    const baselineTrust = 65;
    
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
    
    return days.map((day, index) => {
      const variance = index === days.length - 1 ? 0 : (Math.random() - 0.5) * 0.1;
      const trustVariance = index === days.length - 1 ? 0 : (Math.random() - 0.5) * 10;
      
      return {
        day,
        priceRatio: index === days.length - 1 
          ? avgPriceRatio 
          : Math.max(0.7, Math.min(1, baselinePrice + variance * (index + 1) / 7)),
        trustScore: index === days.length - 1 
          ? avgTrustScore 
          : Math.max(40, Math.min(90, baselineTrust + trustVariance * (index + 1) / 7)),
      };
    });
  };

  const chartData = generateTrendData();

  const priceChange = avgPriceRatio - 0.85;
  const trustChange = avgTrustScore - 65;
  const priceDirection = priceChange >= 0 ? 'up' : 'down';
  const trustDirection = trustChange >= 0 ? 'up' : 'down';

  if (loading) {
    return (
      <div className={cn(
        "rounded-xl border p-6 bg-white dark:bg-primary-800/50",
        "border-surface-200 dark:border-primary-700",
        className
      )}>
        <div className="animate-pulse space-y-4">
          <div className="flex justify-between">
            <div className="w-40 h-6 bg-surface-200 dark:bg-primary-700 rounded" />
            <div className="w-8 h-8 bg-surface-200 dark:bg-primary-700 rounded-full" />
          </div>
          <div className="h-64 bg-surface-200 dark:bg-primary-700 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "rounded-xl border p-6 bg-white dark:bg-primary-800/50",
      "border-surface-200 dark:border-primary-700",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-primary-900 dark:text-surface-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" />
            Drift Detection
          </h3>
          <p className="text-sm text-surface-500 dark:text-surface-400">
            Monitoring model behavior over time
          </p>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-primary-700 transition-colors"
          aria-label="Toggle info"
        >
          <Info className="w-5 h-5 text-surface-400" />
        </button>
      </div>

      {/* Info Tooltip */}
      {showInfo && (
        <div className="mb-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-primary-900 dark:text-surface-100 mb-1">
                What is AI Drift?
              </h4>
              <p className="text-xs text-surface-600 dark:text-surface-400 leading-relaxed">
                Model drift occurs when an AI's behavior changes over time due to shifting data patterns, 
                market conditions, or user behavior. In pricing AI, drift might cause the model to become 
                more lenient or strict than intended. Monitoring helps ensure consistent, fair pricing decisions.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Current Metrics Summary */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className={cn(
          "p-3 rounded-lg border",
          priceDirection === 'up' 
            ? "bg-emerald-500/5 border-emerald-500/20" 
            : "bg-rose-500/5 border-rose-500/20"
        )}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-surface-500">Avg Price Ratio</span>
            {priceDirection === 'up' ? (
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-500" />
            )}
          </div>
          <p className="text-xl font-bold text-primary-900 dark:text-surface-100">
            {(avgPriceRatio * 100).toFixed(1)}%
          </p>
          <p className={cn(
            "text-xs",
            priceDirection === 'up' ? "text-emerald-500" : "text-rose-500"
          )}>
            {priceChange >= 0 ? '+' : ''}{(priceChange * 100).toFixed(1)}% from baseline
          </p>
        </div>

        <div className={cn(
          "p-3 rounded-lg border",
          trustDirection === 'up' 
            ? "bg-emerald-500/5 border-emerald-500/20" 
            : "bg-rose-500/5 border-rose-500/20"
        )}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-surface-500">Avg Trust Score</span>
            {trustDirection === 'up' ? (
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-500" />
            )}
          </div>
          <p className="text-xl font-bold text-primary-900 dark:text-surface-100">
            {avgTrustScore.toFixed(1)}
          </p>
          <p className={cn(
            "text-xs",
            trustDirection === 'up' ? "text-emerald-500" : "text-rose-500"
          )}>
            {trustChange >= 0 ? '+' : ''}{trustChange.toFixed(1)} from baseline
          </p>
        </div>
      </div>

      {/* Drift Status */}
      <div className={cn(
        "mb-4 p-3 rounded-lg flex items-center gap-3",
        driftDetected 
          ? "bg-amber-500/10 border border-amber-500/30"
          : "bg-emerald-500/10 border border-emerald-500/30"
      )}>
        <Activity className={cn(
          "w-5 h-5 flex-shrink-0",
          driftDetected ? "text-amber-500" : "text-emerald-500"
        )} />
        <div>
          <p className={cn(
            "text-sm font-medium",
            driftDetected ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
          )}>
            {driftDetected ? 'Drift Detected' : 'Model Stable'}
          </p>
          <p className="text-xs text-surface-600 dark:text-surface-400">
            {driftDetected 
              ? 'Model behavior has deviated from expected patterns'
              : 'Model behavior is within expected parameters'
            }
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#374151" 
              opacity={0.2}
              vertical={false}
            />
            <XAxis 
              dataKey="day" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#374151', opacity: 0.3 }}
              tickLine={false}
            />
            <YAxis 
              yAxisId="left"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#374151', opacity: 0.3 }}
              tickLine={false}
              domain={[0.6, 1]}
              tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#374151', opacity: 0.3 }}
              tickLine={false}
              domain={[0, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            
            <ReferenceLine 
              yAxisId="left"
              y={0.85} 
              stroke="#8b5cf6" 
              strokeDasharray="5 5" 
              opacity={0.5}
            />
            
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="priceRatio" 
              name="Price Ratio"
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#3b82f6' }}
              animationDuration={800}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="trustScore" 
              name="Trust Score"
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#10b981' }}
              animationDuration={800}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-surface-200 dark:border-primary-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-sm text-surface-600 dark:text-surface-400">Price Ratio</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-sm text-surface-600 dark:text-surface-400">Trust Score</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-0.5 bg-violet-500 opacity-50" style={{ borderTop: '2px dashed' }} />
          <span className="text-sm text-surface-600 dark:text-surface-400">Baseline</span>
        </div>
      </div>
    </div>
  );
};

export default AiDriftChart;