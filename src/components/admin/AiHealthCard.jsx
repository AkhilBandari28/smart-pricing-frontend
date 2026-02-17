import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Brain,
  CheckCircle,
  XCircle,
  TrendingUp,
  Percent
} from 'lucide-react';
import { cn } from '../../utils/helpers';

const STATUS_CONFIG = {
  healthy: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-500',
    icon: CheckCircle,
    label: 'Healthy'
  },
  warning: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-500',
    icon: AlertTriangle,
    label: 'Warning'
  },
  critical: {
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    text: 'text-rose-500',
    icon: XCircle,
    label: 'Critical'
  },
  stable: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-500',
    icon: Activity,
    label: 'Stable'
  }
};

const CARD_ICONS = {
  bias: Shield,
  drift: Activity,
  trust: Brain,
  price: Percent
};

const AiHealthCard = ({ 
  type = 'bias',
  title,
  value,
  status = 'healthy',
  subtitle,
  loading = false,
  className
}) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.healthy;
  const StatusIcon = config.icon;
  const CardIcon = CARD_ICONS[type] || Brain;

  if (loading) {
    return (
      <div className={cn(
        "rounded-xl border p-5 bg-white dark:bg-primary-800/50",
        "border-surface-200 dark:border-primary-700",
        className
      )}>
        <div className="animate-pulse space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 bg-surface-200 dark:bg-primary-700 rounded-lg" />
            <div className="w-20 h-6 bg-surface-200 dark:bg-primary-700 rounded-full" />
          </div>
          <div className="w-24 h-4 bg-surface-200 dark:bg-primary-700 rounded" />
          <div className="w-32 h-8 bg-surface-200 dark:bg-primary-700 rounded" />
          <div className="w-28 h-3 bg-surface-200 dark:bg-primary-700 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "rounded-xl border p-5 transition-all duration-300",
      "bg-white dark:bg-primary-800/50",
      "border-surface-200 dark:border-primary-700",
      "hover:shadow-lg hover:shadow-surface-900/5 dark:hover:shadow-black/20",
      "hover:border-surface-300 dark:hover:border-primary-600",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center",
          config.bg
        )}>
          <CardIcon className={cn("w-5 h-5", config.text)} />
        </div>
        
        {/* Status Badge */}
        <div className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
          config.bg,
          config.text
        )}>
          <StatusIcon className="w-3.5 h-3.5" />
          {config.label}
        </div>
      </div>

      {/* Title */}
      <p className="text-sm text-surface-500 dark:text-surface-400 mb-1">
        {title}
      </p>

      {/* Value */}
      <p className={cn(
        "text-2xl font-bold mb-1",
        "text-primary-900 dark:text-surface-100"
      )}>
        {value}
      </p>

      {/* Subtitle */}
      {subtitle && (
        <p className="text-xs text-surface-400 dark:text-surface-500">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default AiHealthCard;