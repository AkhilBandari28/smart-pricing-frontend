import { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, Shield, Activity, 
  Clock, Award, AlertCircle, RefreshCw, Brain, Sparkles 
} from 'lucide-react';
import { trustAPI } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import { PageLoader } from '../../components/common/Loading';
import { cn } from '../../utils/helpers';

const TrustDashboard = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTrustHistory();
  }, []);

  const fetchTrustHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await trustAPI.getMyHistory();
      const data = response.data?.data || response.data || [];
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch trust history:', err);
      setError('Failed to load trust history');
    } finally {
      setLoading(false);
    }
  };

  // Calculate current trust score from latest entry
  const currentScore = history.length > 0 
    ? history[0]?.newScore || 50 
    : 50;

  // Calculate stats
  const totalPositive = history.filter(h => h.changeAmount > 0).length;
  const totalNegative = history.filter(h => h.changeAmount < 0).length;
  const avgChange = history.length > 0 
    ? (history.reduce((sum, h) => sum + h.changeAmount, 0) / history.length).toFixed(1)
    : 0;

  // Count AI-influenced decisions
  const aiDecisions = history.filter(h => 
    h.reason?.toLowerCase().includes('ai') || 
    h.reason?.includes('NEGOTIATION') ||
    h.reason?.includes('ACCEPTED') ||
    h.reason?.includes('REJECTED')
  ).length;

  // Get trust level label and color
  const getTrustLevel = (score) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-emerald-500', bg: 'bg-emerald-500' };
    if (score >= 60) return { label: 'Good', color: 'text-blue-500', bg: 'bg-blue-500' };
    if (score >= 40) return { label: 'Fair', color: 'text-amber-500', bg: 'bg-amber-500' };
    if (score >= 20) return { label: 'Low', color: 'text-orange-500', bg: 'bg-orange-500' };
    return { label: 'Poor', color: 'text-rose-500', bg: 'bg-rose-500' };
  };

  const trustLevel = getTrustLevel(currentScore);

  // Check if reason is AI-related
  const isAiRelated = (reason) => {
    if (!reason) return false;
    const lowerReason = reason.toLowerCase();
    return lowerReason.includes('ai') || 
           lowerReason.includes('negotiation') ||
           lowerReason.includes('accepted') ||
           lowerReason.includes('rejected') ||
           lowerReason.includes('counter') ||
           lowerReason.includes('offer');
  };

  // Format reason for display
  const formatReason = (reason) => {
    if (!reason) return 'Unknown';
    return reason
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <PageLoader message="Loading trust score..." />;
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-primary-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-primary-900 dark:text-surface-100">
              Trust Score Dashboard
            </h1>
            <p className="text-surface-500 mt-1">
              Track your AI-powered trust score and history
            </p>
          </div>
          <button
            onClick={fetchTrustHistory}
            className="flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-800 
                     text-primary-700 dark:text-primary-300 rounded-xl hover:bg-primary-200 
                     dark:hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-500" />
            <p className="text-rose-600 dark:text-rose-400">{error}</p>
          </div>
        )}

        {/* Main Trust Score Card */}
        <Card className="mb-8 overflow-hidden">
          <div className="bg-gradient-to-br from-primary-800 to-primary-900 p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              {/* Score Display */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center">
                    <div className="w-28 h-28 rounded-full bg-white/10 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-4xl font-bold text-white">{currentScore}</span>
                        <span className="text-white/70 text-sm block">/ 100</span>
                      </div>
                    </div>
                  </div>
                  {/* Progress ring */}
                  <svg className="absolute inset-0 w-32 h-32 -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="58"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-white/20"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="58"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${(currentScore / 100) * 364} 364`}
                      strokeLinecap="round"
                      className={trustLevel.color.replace('text-', 'text-')}
                      style={{ color: trustLevel.color.includes('emerald') ? '#10b981' : 
                               trustLevel.color.includes('blue') ? '#3b82f6' :
                               trustLevel.color.includes('amber') ? '#f59e0b' :
                               trustLevel.color.includes('orange') ? '#f97316' : '#f43f5e' }}
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Your Trust Score</h2>
                  <span className={cn(
                    "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium",
                    trustLevel.bg + "/20",
                    trustLevel.color
                  )}>
                    <Shield className="w-4 h-4 mr-1" />
                    {trustLevel.label}
                  </span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-white/10 rounded-xl">
                  <div className="flex items-center justify-center mb-2">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                  </div>
                  <p className="text-2xl font-bold text-white">{totalPositive}</p>
                  <p className="text-xs text-white/70">Positive</p>
                </div>
                <div className="text-center p-4 bg-white/10 rounded-xl">
                  <div className="flex items-center justify-center mb-2">
                    <TrendingDown className="w-5 h-5 text-rose-400" />
                  </div>
                  <p className="text-2xl font-bold text-white">{totalNegative}</p>
                  <p className="text-xs text-white/70">Negative</p>
                </div>
                <div className="text-center p-4 bg-white/10 rounded-xl">
                  <div className="flex items-center justify-center mb-2">
                    <Activity className="w-5 h-5 text-blue-400" />
                  </div>
                  <p className="text-2xl font-bold text-white">{avgChange}</p>
                  <p className="text-xs text-white/70">Avg Change</p>
                </div>
                <div className="text-center p-4 bg-white/10 rounded-xl">
                  <div className="flex items-center justify-center mb-2">
                    <Brain className="w-5 h-5 text-violet-400" />
                  </div>
                  <p className="text-2xl font-bold text-white">{aiDecisions}</p>
                  <p className="text-xs text-white/70">AI Decisions</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">Total Changes</p>
                  <p className="text-xl font-bold text-primary-900 dark:text-surface-100">
                    {history.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">Positive Changes</p>
                  <p className="text-xl font-bold text-emerald-500">+{totalPositive}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-500/10 rounded-xl flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-rose-500" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">Negative Changes</p>
                  <p className="text-xl font-bold text-rose-500">-{totalNegative}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <Award className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">Current Score</p>
                  <p className="text-xl font-bold text-primary-900 dark:text-surface-100">
                    {currentScore}/100
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center">
                  <Brain className="w-5 h-5 text-violet-500" />
                </div>
                <div>
                  <p className="text-sm text-surface-500">AI Decisions</p>
                  <p className="text-xl font-bold text-violet-500">{aiDecisions}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trust Score Chart (Visual representation) */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-accent-500" />
              Trust Score History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                <p className="text-surface-500">No trust history yet</p>
                <p className="text-sm text-surface-400 mt-1">
                  Complete negotiations to build your trust score
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Simple bar chart visualization */}
                <div className="flex items-end gap-1 h-40 px-4">
                  {history.slice(0, 20).reverse().map((item, index) => {
                    const height = (item.newScore / 100) * 100;
                    const isPositive = item.changeAmount >= 0;
                    const isAi = isAiRelated(item.reason);
                    return (
                      <div
                        key={index}
                        className="flex-1 min-w-[20px] group relative"
                      >
                        <div
                          className={cn(
                            "w-full rounded-t transition-all",
                            isAi 
                              ? "bg-gradient-to-t from-violet-500 to-purple-400" 
                              : isPositive 
                                ? "bg-emerald-500" 
                                : "bg-rose-500",
                            "hover:opacity-80"
                          )}
                          style={{ height: `${height}%` }}
                        />
                        {/* AI indicator dot */}
                        {isAi && (
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2">
                            <Brain className="w-3 h-3 text-violet-500" />
                          </div>
                        )}
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                          <div className="bg-primary-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            Score: {item.newScore} ({isPositive ? '+' : ''}{item.changeAmount})
                            {isAi && ' 🤖'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center text-xs text-surface-500 px-4">
                  <span>Older</span>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-emerald-500 rounded" /> Positive
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-rose-500 rounded" /> Negative
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-gradient-to-t from-violet-500 to-purple-400 rounded" /> AI Decision
                    </span>
                  </div>
                  <span>Recent</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trust History Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-accent-500" />
              Trust Score Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                <p className="text-surface-500">No history to display</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item, index) => {
                  const isPositive = item.changeAmount >= 0;
                  const isAi = isAiRelated(item.reason);
                  return (
                    <div
                      key={index}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-xl border transition-colors",
                        isAi 
                          ? "bg-violet-500/5 border-violet-500/20"
                          : isPositive 
                            ? "bg-emerald-500/5 border-emerald-500/20" 
                            : "bg-rose-500/5 border-rose-500/20"
                      )}
                    >
                      {/* Icon */}
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                        isAi 
                          ? "bg-violet-500/20"
                          : isPositive 
                            ? "bg-emerald-500/20" 
                            : "bg-rose-500/20"
                      )}>
                        {isAi ? (
                          <Brain className="w-5 h-5 text-violet-500" />
                        ) : isPositive ? (
                          <TrendingUp className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-rose-500" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-primary-900 dark:text-surface-100">
                                {formatReason(item.reason)}
                              </p>
                              {/* AI Decision Badge */}
                              {isAi && (
                                <span 
                                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-500/10 
                                           text-violet-600 dark:text-violet-400 rounded-full text-xs font-medium"
                                  title="AI decision influenced this trust score change"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  AI Powered
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-surface-500 mt-1">
                              Reference ID: #{item.referenceId || 'N/A'}
                            </p>
                            {isAi && (
                              <p className="text-xs text-violet-500 dark:text-violet-400 mt-1 flex items-center gap-1">
                                <Brain className="w-3 h-3" />
                                AI decision influenced this trust score change
                              </p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className={cn(
                              "text-lg font-bold",
                              isAi 
                                ? "text-violet-500"
                                : isPositive 
                                  ? "text-emerald-500" 
                                  : "text-rose-500"
                            )}>
                              {isPositive ? '+' : ''}{item.changeAmount}
                            </p>
                            <p className="text-sm text-surface-500">
                              Score: {item.newScore}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-surface-400 mt-2">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Explainability Note */}
        <div className="mt-8 p-4 bg-violet-500/10 border border-violet-500/20 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-violet-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 text-violet-500" />
            </div>
            <div>
              <h4 className="font-semibold text-violet-600 dark:text-violet-400 mb-1">
                AI-Powered Trust Scoring
              </h4>
              <p className="text-sm text-surface-600 dark:text-surface-400">
                Your trust score is influenced by AI-powered negotiation decisions. When you negotiate prices, 
                our AI analyzes your behavior patterns to determine fair pricing and adjust your trust score accordingly. 
                Positive negotiations build trust, while rejected offers or canceled orders may decrease it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrustDashboard;