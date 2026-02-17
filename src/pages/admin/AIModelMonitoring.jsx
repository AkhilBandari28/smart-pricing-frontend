import { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Brain, 
  Target, 
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Info,
  Loader2,
  Shield,
  Gauge,
  Database,
  Cpu
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import MetricCard from '../../components/admin/MetricCard';
import SimpleTrendChart from '../../components/admin/SimpleTrendChart';
import { adminAPI } from '../../services/api';
import { cn } from '../../utils/helpers';

// Mock data generators
const generateMockMetrics = () => ({
  accuracy: 0.82 + (Math.random() * 0.1),
  acceptRate: 0.48 + (Math.random() * 0.1),
  counterRate: 0.28 + (Math.random() * 0.1),
  rejectRate: 0.18 + (Math.random() * 0.05),
  avgConfidence: 0.75 + (Math.random() * 0.15),
  modelVersion: 'v1.3.2',
  lastTrainedAt: new Date(Date.now() - (Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString(),
  dataWindowDays: 14,
  driftScore: Math.random() * 0.4,
  totalPredictions: Math.floor(1000 + Math.random() * 500),
  avgResponseTime: 45 + Math.floor(Math.random() * 30)
});

const generateMockTrendData = (days = 14) => {
  const data = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    const baseAccept = 40 + Math.floor(Math.random() * 20);
    const baseCounter = 25 + Math.floor(Math.random() * 15);
    const baseReject = 15 + Math.floor(Math.random() * 15);

    data.push({
      date: date.toISOString().split('T')[0],
      accept: baseAccept,
      counter: baseCounter,
      reject: baseReject
    });
  }

  return data;
};

const AIModelMonitoring = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [isUsingMockData, setIsUsingMockData] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Try to fetch real data
      let metricsData = null;
      let trendDataResult = [];

      try {
        if (adminAPI.getAiMetrics) {
          const metricsResponse = await adminAPI.getAiMetrics();
          metricsData = metricsResponse.data?.data || metricsResponse.data;
        }
        if (adminAPI.getDecisionTrend) {
          const trendResponse = await adminAPI.getDecisionTrend();
          trendDataResult = trendResponse.data?.data || trendResponse.data || [];
        }
      } catch (apiError) {
        console.log('API not available, using mock data');
      }

      // Fallback to mock data
      if (!metricsData) {
        metricsData = generateMockMetrics();
        setIsUsingMockData(true);
      }
      if (!trendDataResult || trendDataResult.length === 0) {
        trendDataResult = generateMockTrendData();
        setIsUsingMockData(true);
      }

      setMetrics(metricsData);
      setTrendData(trendDataResult);
    } catch (error) {
      console.error('Failed to fetch AI metrics:', error);
      setMetrics(generateMockMetrics());
      setTrendData(generateMockTrendData());
      setIsUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  // Determine health status
  const healthStatus = useMemo(() => {
    if (!metrics) return { status: 'unknown', message: 'Loading...' };

    const { accuracy, driftScore, avgConfidence } = metrics;

    if (driftScore > 0.35 || accuracy < 0.75) {
      return { 
        status: 'critical', 
        message: 'Model retraining recommended',
        color: 'text-rose-400',
        bgColor: 'bg-rose-500/10',
        borderColor: 'border-rose-500/30'
      };
    }
    if (driftScore > 0.25 || accuracy < 0.82 || avgConfidence < 0.7) {
      return { 
        status: 'warning', 
        message: 'Monitor closely - performance degrading',
        color: 'text-amber-400',
        bgColor: 'bg-amber-500/10',
        borderColor: 'border-amber-500/30'
      };
    }
    return { 
      status: 'healthy', 
      message: 'Model performing normally',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30'
    };
  }, [metrics]);

  // Get drift status
  const getDriftStatus = (score) => {
    if (score < 0.15) return { label: 'LOW', color: 'text-emerald-400', bg: 'bg-emerald-500' };
    if (score < 0.30) return { label: 'MEDIUM', color: 'text-amber-400', bg: 'bg-amber-500' };
    return { label: 'HIGH', color: 'text-rose-400', bg: 'bg-rose-500' };
  };

  // Get accuracy status
  const getAccuracyStatus = (accuracy) => {
    if (accuracy >= 0.85) return 'healthy';
    if (accuracy >= 0.75) return 'warning';
    return 'critical';
  };

  // Get confidence status
  const getConfidenceStatus = (confidence) => {
    if (confidence >= 0.80) return 'healthy';
    if (confidence >= 0.65) return 'warning';
    return 'critical';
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

  // Calculate days since training
  const daysSinceTraining = useMemo(() => {
    if (!metrics?.lastTrainedAt) return 0;
    const trained = new Date(metrics.lastTrainedAt);
    const now = new Date();
    return Math.floor((now - trained) / (1000 * 60 * 60 * 24));
  }, [metrics]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-accent-500 animate-spin mx-auto mb-4" />
          <p className="text-surface-400">Loading AI monitoring data...</p>
        </div>
      </div>
    );
  }

  const driftStatus = getDriftStatus(metrics?.driftScore || 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl 
                              flex items-center justify-center">
                  <Cpu className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl font-display font-bold text-white">
                  AI Model Monitoring
                </h1>
              </div>
              <p className="text-surface-400">
                Real-time performance metrics and drift detection
              </p>
              {isUsingMockData && (
                <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-amber-500/20 
                               text-amber-400 rounded text-xs">
                  <Info className="w-3 h-3" />
                  Using simulated data for demonstration
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Health Status Badge */}
              <div className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg border",
                healthStatus.bgColor,
                healthStatus.borderColor
              )}>
                {healthStatus.status === 'healthy' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                {healthStatus.status === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                {healthStatus.status === 'critical' && <AlertTriangle className="w-4 h-4 text-rose-400" />}
                <span className={cn("text-sm font-medium", healthStatus.color)}>
                  {healthStatus.message}
                </span>
              </div>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-surface-800 border border-surface-700 
                         rounded-lg text-surface-300 hover:text-white hover:bg-surface-700 transition-colors"
              >
                <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            title="Model Version"
            value={metrics?.modelVersion || 'N/A'}
            subtitle={`Trained ${daysSinceTraining} days ago`}
            icon={Database}
            status={daysSinceTraining > 14 ? 'warning' : 'healthy'}
          />
          <MetricCard
            title="Accuracy"
            value={`${Math.round((metrics?.accuracy || 0) * 100)}%`}
            subtitle="Based on feedback data"
            icon={Target}
            status={getAccuracyStatus(metrics?.accuracy || 0)}
          />
          <MetricCard
            title="Avg Confidence"
            value={`${Math.round((metrics?.avgConfidence || 0) * 100)}%`}
            subtitle="AI decision certainty"
            icon={Gauge}
            status={getConfidenceStatus(metrics?.avgConfidence || 0)}
          />
          <MetricCard
            title="Drift Score"
            value={(metrics?.driftScore || 0).toFixed(2)}
            subtitle={`Status: ${driftStatus.label}`}
            icon={Activity}
            status={driftStatus.label === 'LOW' ? 'healthy' : driftStatus.label === 'MEDIUM' ? 'warning' : 'critical'}
          />
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">Accept Rate</p>
                    <p className="text-xl font-bold text-emerald-400">
                      {Math.round((metrics?.acceptRate || 0) * 100)}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-surface-500">Total</p>
                  <p className="text-sm font-medium text-surface-300">
                    {metrics?.totalPredictions || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">Counter Rate</p>
                    <p className="text-xl font-bold text-amber-400">
                      {Math.round((metrics?.counterRate || 0) * 100)}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-surface-500">Avg Response</p>
                  <p className="text-sm font-medium text-surface-300">
                    {metrics?.avgResponseTime || 0}ms
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-500/10 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-rose-400" />
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">Reject Rate</p>
                    <p className="text-xl font-bold text-rose-400">
                      {Math.round((metrics?.rejectRate || 0) * 100)}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-surface-500">Window</p>
                  <p className="text-sm font-medium text-surface-300">
                    {metrics?.dataWindowDays || 14} days
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          {/* Decision Trend Chart */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-accent-500" />
                  Decision Distribution Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleTrendChart data={trendData} height={220} />
              </CardContent>
            </Card>
          </div>

          {/* Drift Indicator Panel */}
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Shield className="w-5 h-5 text-blue-500" />
                  Model Drift Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Drift Score Visual */}
                <div className="text-center py-4">
                  <div className="relative w-32 h-32 mx-auto">
                    <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        className="text-surface-700"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${(metrics?.driftScore || 0) * 314} 314`}
                        strokeLinecap="round"
                        className={driftStatus.label === 'LOW' ? 'text-emerald-500' : 
                                  driftStatus.label === 'MEDIUM' ? 'text-amber-500' : 'text-rose-500'}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={cn("text-3xl font-bold", driftStatus.color)}>
                        {((metrics?.driftScore || 0) * 100).toFixed(0)}%
                      </span>
                      <span className="text-xs text-surface-500">Drift</span>
                    </div>
                  </div>
                  <div className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-full mt-4 text-sm font-medium",
                    driftStatus.label === 'LOW' ? 'bg-emerald-500/20 text-emerald-400' :
                    driftStatus.label === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-rose-500/20 text-rose-400'
                  )}>
                    <span className={cn("w-2 h-2 rounded-full", driftStatus.bg)} />
                    {driftStatus.label} DRIFT
                  </div>
                </div>

                <div className="pt-4 border-t border-surface-700">
                  <p className="text-xs text-surface-400 leading-relaxed">
                    Drift score measures how much customer behavior has changed 
                    compared to the data used to train the model. Higher drift 
                    indicates the model may need retraining.
                  </p>
                </div>

                {/* Drift Thresholds */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-emerald-400">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                      Low (&lt;15%)
                    </span>
                    <span className="text-surface-500">Normal</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-amber-400">
                      <span className="w-2 h-2 bg-amber-500 rounded-full" />
                      Medium (15-30%)
                    </span>
                    <span className="text-surface-500">Monitor</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-rose-400">
                      <span className="w-2 h-2 bg-rose-500 rounded-full" />
                      High (&gt;30%)
                    </span>
                    <span className="text-surface-500">Retrain</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Retraining Recommendation */}
        <Card className={cn(
          "mb-8 border-2",
          healthStatus.status === 'critical' 
            ? "border-rose-500/50 bg-rose-500/5" 
            : healthStatus.status === 'warning'
            ? "border-amber-500/50 bg-amber-500/5"
            : "border-emerald-500/50 bg-emerald-500/5"
        )}>
          <CardContent className="py-6">
            <div className="flex items-start gap-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                healthStatus.status === 'critical' ? "bg-rose-500/20" :
                healthStatus.status === 'warning' ? "bg-amber-500/20" : "bg-emerald-500/20"
              )}>
                {healthStatus.status === 'critical' || healthStatus.status === 'warning' ? (
                  <AlertTriangle className={cn(
                    "w-6 h-6",
                    healthStatus.status === 'critical' ? "text-rose-400" : "text-amber-400"
                  )} />
                ) : (
                  <CheckCircle className="w-6 h-6 text-emerald-400" />
                )}
              </div>
              <div className="flex-1">
                <h3 className={cn(
                  "text-lg font-semibold mb-2",
                  healthStatus.color
                )}>
                  {healthStatus.status === 'critical' 
                    ? "Retraining Recommended" 
                    : healthStatus.status === 'warning'
                    ? "Performance Monitoring Required"
                    : "Model Performing Well"}
                </h3>
                <p className="text-sm text-surface-400 mb-4">
                  {healthStatus.status === 'critical' 
                    ? "The model shows significant drift and degraded accuracy. Retraining with recent data is recommended to maintain optimal performance."
                    : healthStatus.status === 'warning'
                    ? "Some performance indicators are below optimal levels. Continue monitoring and consider scheduling a retraining session if metrics continue to decline."
                    : "All performance indicators are within healthy ranges. The model is making reliable predictions based on current customer behavior patterns."}
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-surface-500">
                  <span>Last trained: {formatDate(metrics?.lastTrainedAt)}</span>
                  <span>Data window: {metrics?.dataWindowDays || 14} days</span>
                  <span>Predictions: {metrics?.totalPredictions || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Explainability Notes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="w-5 h-5 text-blue-500" />
              Understanding AI Monitoring
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Why Monitor AI Models?</h4>
                <p className="text-xs text-surface-400 leading-relaxed">
                  AI models learn from historical data, but customer behavior changes over time. 
                  Regular monitoring ensures the AI continues to make accurate decisions and 
                  identifies when the model needs to be updated with fresh data.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-white mb-2">What is Model Drift?</h4>
                <p className="text-xs text-surface-400 leading-relaxed">
                  Drift occurs when the patterns in new data differ from what the model was 
                  trained on. This can happen due to seasonal changes, market shifts, or 
                  evolving customer preferences. High drift indicates the model may be 
                  making decisions based on outdated patterns.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-white mb-2">When to Retrain?</h4>
                <p className="text-xs text-surface-400 leading-relaxed">
                  Consider retraining when accuracy drops below 80%, drift score exceeds 30%, 
                  or decision confidence consistently falls below 70%. Regular retraining 
                  (every 2-4 weeks) helps maintain optimal performance.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-white mb-2">What Should Admins Do?</h4>
                <p className="text-xs text-surface-400 leading-relaxed">
                  Check this dashboard weekly. If warnings appear, review recent negotiation 
                  outcomes for unusual patterns. For critical alerts, coordinate with the 
                  data team to schedule model retraining using the latest transaction data.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AIModelMonitoring;