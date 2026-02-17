import { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { AlertTriangle, Info, Shield, CheckCircle } from 'lucide-react';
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
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-surface-600 dark:text-surface-400">
              Acceptance Rate:
            </span>
            <span className="font-semibold text-primary-900 dark:text-surface-100">
              {entry.value?.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const AiBiasChart = ({ 
  lowTrustRate = 0, 
  highTrustRate = 0,
  loading = false,
  className 
}) => {
  const [showInfo, setShowInfo] = useState(false);
  
  const difference = Math.abs(highTrustRate - lowTrustRate);
  const hasBias = difference > 20;

  const chartData = [
    {
      name: 'Low Trust Users',
      rate: lowTrustRate,
      fill: '#f59e0b'
    },
    {
      name: 'High Trust Users',
      rate: highTrustRate,
      fill: '#10b981'
    }
  ];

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
            <Shield className="w-5 h-5 text-violet-500" />
            Bias Analysis
          </h3>
          <p className="text-sm text-surface-500 dark:text-surface-400">
            Comparing acceptance rates by user trust level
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
        <div className="mb-4 p-4 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-primary-900 dark:text-surface-100 mb-1">
                What is AI Bias?
              </h4>
              <p className="text-xs text-surface-600 dark:text-surface-400 leading-relaxed">
                AI bias occurs when the model unfairly favors or discriminates against certain user groups. 
                In pricing, this might mean high-trust users consistently get better deals than low-trust users, 
                regardless of other valid factors. A difference greater than 20% may indicate potential bias.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bias Warning Banner */}
      {hasBias && (
        <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
              Potential Bias Detected
            </p>
            <p className="text-xs text-surface-600 dark:text-surface-400">
              {difference.toFixed(1)}% difference in acceptance rates between trust levels
            </p>
          </div>
        </div>
      )}

      {/* No Bias Success Banner */}
      {!hasBias && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              No Significant Bias Detected
            </p>
            <p className="text-xs text-surface-600 dark:text-surface-400">
              Acceptance rates are balanced across trust levels ({difference.toFixed(1)}% difference)
            </p>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            barSize={60}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#374151" 
              opacity={0.2}
              vertical={false}
            />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#374151', opacity: 0.3 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              axisLine={{ stroke: '#374151', opacity: 0.3 }}
              tickLine={false}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="rate" 
              radius={[8, 8, 0, 0]}
              animationDuration={800}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-surface-200 dark:border-primary-700">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-sm text-surface-600 dark:text-surface-400">
            Low Trust ({lowTrustRate.toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-sm text-surface-600 dark:text-surface-400">
            High Trust ({highTrustRate.toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  );
};

export default AiBiasChart;