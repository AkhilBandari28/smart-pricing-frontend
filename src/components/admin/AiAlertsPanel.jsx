import { 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  Bell,
  Lightbulb,
  ShieldAlert,
  XCircle
} from 'lucide-react';
import { cn } from '../../utils/helpers';

const ALERT_ICONS = {
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
  critical: ShieldAlert
};

const ALERT_STYLES = {
  warning: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    icon: 'text-amber-500',
    text: 'text-amber-600 dark:text-amber-400'
  },
  error: {
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    icon: 'text-rose-500',
    text: 'text-rose-600 dark:text-rose-400'
  },
  info: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    icon: 'text-blue-500',
    text: 'text-blue-600 dark:text-blue-400'
  },
  critical: {
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    icon: 'text-rose-500',
    text: 'text-rose-600 dark:text-rose-400'
  }
};

const getAlertType = (message) => {
  const lowerMsg = message?.toLowerCase() || '';
  if (lowerMsg.includes('critical') || lowerMsg.includes('severe')) return 'critical';
  if (lowerMsg.includes('error') || lowerMsg.includes('failed')) return 'error';
  if (lowerMsg.includes('info') || lowerMsg.includes('note')) return 'info';
  return 'warning';
};

const AlertItem = ({ message, index }) => {
  const type = getAlertType(message);
  const styles = ALERT_STYLES[type];
  const Icon = ALERT_ICONS[type];

  return (
    <div 
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border transition-all",
        "hover:shadow-md",
        styles.bg,
        styles.border
      )}
    >
      <div className={cn(
        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
        styles.bg
      )}>
        <Icon className={cn("w-4 h-4", styles.icon)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("text-sm font-medium", styles.text)}>
          Alert #{index + 1}
        </p>
        <p className="text-sm text-surface-600 dark:text-surface-400 mt-0.5">
          {message}
        </p>
      </div>
    </div>
  );
};

const AiAlertsPanel = ({ 
  warnings = [], 
  recommendation = '',
  loading = false,
  className 
}) => {
  const hasWarnings = warnings && warnings.length > 0;

  if (loading) {
    return (
      <div className={cn(
        "rounded-xl border p-6 bg-white dark:bg-primary-800/50",
        "border-surface-200 dark:border-primary-700",
        className
      )}>
        <div className="animate-pulse space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-surface-200 dark:bg-primary-700 rounded-lg" />
            <div className="w-40 h-6 bg-surface-200 dark:bg-primary-700 rounded" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-surface-200 dark:bg-primary-700 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "rounded-xl border bg-white dark:bg-primary-800/50",
      "border-surface-200 dark:border-primary-700",
      className
    )}>
      {/* Header */}
      <div className="p-6 border-b border-surface-200 dark:border-primary-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              hasWarnings ? "bg-amber-500/10" : "bg-emerald-500/10"
            )}>
              {hasWarnings ? (
                <Bell className="w-5 h-5 text-amber-500" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-500" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-primary-900 dark:text-surface-100">
                AI Alerts & Notifications
              </h3>
              <p className="text-sm text-surface-500 dark:text-surface-400">
                {hasWarnings 
                  ? `${warnings.length} active alert${warnings.length > 1 ? 's' : ''}`
                  : 'All systems operational'
                }
              </p>
            </div>
          </div>
          
          {/* Status Badge */}
          <div className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium",
            hasWarnings 
              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" 
              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          )}>
            {hasWarnings ? 'Attention Required' : 'Healthy'}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* No Warnings State */}
        {!hasWarnings && (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
            <h4 className="text-lg font-semibold text-primary-900 dark:text-surface-100 mb-2">
              AI Operating Normally
            </h4>
            <p className="text-sm text-surface-500 dark:text-surface-400 max-w-md mx-auto">
              No alerts or warnings detected. The AI pricing model is functioning within expected parameters.
            </p>
          </div>
        )}

        {/* Warnings List */}
        {hasWarnings && (
          <div className="space-y-3 mb-6">
            {warnings.map((warning, index) => (
              <AlertItem key={index} message={warning} index={index} />
            ))}
          </div>
        )}

        {/* Recommendation Section */}
        {recommendation && (
          <div className={cn(
            "p-4 rounded-xl border",
            "bg-gradient-to-r from-violet-500/5 to-purple-500/5",
            "border-violet-500/20"
          )}>
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-5 h-5 text-violet-500" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-primary-900 dark:text-surface-100 mb-1">
                  AI Recommendation
                </h4>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                  {recommendation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Explainability Tip */}
        <div className="mt-6 p-4 rounded-lg bg-surface-100/50 dark:bg-primary-700/30 border border-surface-200 dark:border-primary-700">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-surface-400 flex-shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-medium text-surface-600 dark:text-surface-400 mb-1">
                Explainability Tip
              </h5>
              <p className="text-xs text-surface-500 dark:text-surface-500 leading-relaxed">
                AI alerts help maintain transparency and trust in automated pricing decisions. 
                Regular monitoring ensures fair treatment across all user segments and helps identify 
                potential issues before they impact business outcomes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiAlertsPanel;