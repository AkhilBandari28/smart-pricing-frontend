import { cn } from '../../utils/helpers';

const MetricCard = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  status = 'normal', 
  trend,
  trendDirection 
}) => {
  const statusColors = {
    healthy: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      indicator: 'bg-emerald-500'
    },
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      indicator: 'bg-amber-500'
    },
    critical: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/30',
      text: 'text-rose-400',
      indicator: 'bg-rose-500'
    },
    normal: {
      bg: 'bg-surface-800/50',
      border: 'border-surface-700',
      text: 'text-surface-300',
      indicator: 'bg-surface-500'
    }
  };

  const colors = statusColors[status] || statusColors.normal;

  return (
    <div className={cn(
      "relative p-5 rounded-xl border transition-all",
      colors.bg,
      colors.border
    )}>
      <div className={cn(
        "absolute top-3 right-3 w-2 h-2 rounded-full",
        colors.indicator
      )} />

      <div className="flex items-start gap-4">
        {Icon && (
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            colors.bg
          )}>
            <Icon className={cn("w-5 h-5", colors.text)} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-surface-500 uppercase tracking-wider mb-1">
            {title}
          </p>
          <p className={cn("text-2xl font-bold", colors.text)}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-surface-500 mt-1">{subtitle}</p>
          )}
          {trend !== undefined && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-xs",
              trendDirection === 'up' ? 'text-emerald-400' : 
              trendDirection === 'down' ? 'text-rose-400' : 'text-surface-400'
            )}>
              <span>{trendDirection === 'up' ? '↑' : trendDirection === 'down' ? '↓' : '→'}</span>
              <span>{trend}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;