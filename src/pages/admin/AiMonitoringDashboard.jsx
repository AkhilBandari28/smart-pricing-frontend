import { useState, useEffect, useCallback } from 'react';
import { 
  Brain, 
  RefreshCw, 
  Shield, 
  Activity, 
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  TrendingUp,
  Percent
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import AiHealthCard from '../../components/admin/AiHealthCard';
import AiBiasChart from '../../components/admin/AiBiasChart';
import AiDriftChart from '../../components/admin/AiDriftChart';
import AiAlertsPanel from '../../components/admin/AiAlertsPanel';
import { Card, CardContent } from '../../components/common/Card';
import { cn } from '../../utils/helpers';

const AiMonitoringDashboard = () => {
  const [decisionStats, setDecisionStats] = useState(null);
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const [statsResponse, healthResponse] = await Promise.all([
        adminAPI.getAiDecisionStats(),
        adminAPI.getAiHealth()
      ]);

      setDecisionStats(statsResponse.data?.data || statsResponse.data);
      setHealthData(healthResponse.data?.data || healthResponse.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to fetch AI monitoring data:', err);
      setError('Failed to load AI monitoring data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    fetchData(true);
  };

  const getBiasStatus = () => {
    if (!healthData) return 'healthy';
    if (healthData.biasDetected) return 'critical';
    const diff = Math.abs((healthData.highTrustAcceptanceRate || 0) - (healthData.lowTrustAcceptanceRate || 0));
    if (diff > 15) return 'warning';
    return 'healthy';
  };

  const getDriftStatus = () => {
    if (!healthData) return 'stable';
    if (healthData.driftDetected) return 'warning';
    return 'stable';
  };

  const getTrustStatus = () => {
    if (!healthData) return 'healthy';
    const score = healthData.avgTrustScore || 0;
    if (score < 40) return 'critical';
    if (score < 60) return 'warning';
    return 'healthy';
  };

  const getPriceStatus = () => {
    if (!healthData) return 'healthy';
    const ratio = healthData.avgPriceRatio || 0;
    if (ratio < 0.7 || ratio > 0.95) return 'warning';
    return 'healthy';
  };

  const formatLastUpdated = () => {
    if (!lastUpdated) return '';
    return lastUpdated.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="border-rose-500/30">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-rose-500/10 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              </div>
              <h3 className="text-xl font-semibold text-rose-500 mb-2">
                Error Loading Dashboard
              </h3>
              <p className="text-surface-400 mb-6 max-w-md mx-auto">
                {error}
              </p>
              <button
                onClick={() => fetchData()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 
                         text-white rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 
                            flex items-center justify-center shadow-lg shadow-violet-500/25">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  AI Monitoring & Governance
                </h1>
                <p className="text-surface-400 mt-1">
                  Transparency, Bias & Drift Detection
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {lastUpdated && (
                <div className="flex items-center gap-2 text-sm text-surface-400">
                  <Clock className="w-4 h-4" />
                  <span>Last updated: {formatLastUpdated()}</span>
                </div>
              )}
              
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg",
                  "bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30",
                  "text-violet-400 hover:text-violet-300 transition-all",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
                <span className="hidden sm:inline">
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Section 1: AI Health Summary Cards */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-violet-500" />
            <h2 className="text-lg font-semibold text-white">AI Health Summary</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AiHealthCard
              type="bias"
              title="Bias Status"
              value={healthData?.biasDetected ? 'Detected' : 'Healthy'}
              status={getBiasStatus()}
              subtitle="User segment fairness"
              loading={loading}
            />
            <AiHealthCard
              type="drift"
              title="Drift Status"
              value={healthData?.driftDetected ? 'Detected' : 'Stable'}
              status={getDriftStatus()}
              subtitle="Model consistency"
              loading={loading}
            />
            <AiHealthCard
              type="trust"
              title="Avg Trust Score"
              value={healthData?.avgTrustScore?.toFixed(1) || '—'}
              status={getTrustStatus()}
              subtitle="User reliability metric"
              loading={loading}
            />
            <AiHealthCard
              type="price"
              title="Avg Price Ratio"
              value={healthData?.avgPriceRatio ? `${(healthData.avgPriceRatio * 100).toFixed(1)}%` : '—'}
              status={getPriceStatus()}
              subtitle="Offer vs base price"
              loading={loading}
            />
          </div>
        </section>

        {/* Decision Stats Summary */}
        {decisionStats && !loading && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-violet-500" />
              <h2 className="text-lg font-semibold text-white">Decision Statistics</h2>
            </div>
            
            <Card>
              <CardContent className="py-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">
                      {decisionStats.acceptedCount || 0}
                    </p>
                    <p className="text-sm text-surface-400">Accepted</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-rose-500/10 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-rose-500" />
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">
                      {decisionStats.rejectedCount || 0}
                    </p>
                    <p className="text-sm text-surface-400">Rejected</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-amber-500/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-amber-500" />
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">
                      {decisionStats.counterCount || 0}
                    </p>
                    <p className="text-sm text-surface-400">Counter Offers</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-violet-500/10 flex items-center justify-center">
                      <Percent className="w-6 h-6 text-violet-500" />
                    </div>
                    <p className="text-2xl font-bold text-white mb-1">
                      {decisionStats.averageConfidence 
                        ? `${(decisionStats.averageConfidence * 100).toFixed(0)}%`
                        : '—'
                      }
                    </p>
                    <p className="text-sm text-surface-400">Avg Confidence</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Section 2 & 3: Charts Grid */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AiBiasChart
              lowTrustRate={healthData?.lowTrustAcceptanceRate || 0}
              highTrustRate={healthData?.highTrustAcceptanceRate || 0}
              loading={loading}
            />

            <AiDriftChart
              avgPriceRatio={healthData?.avgPriceRatio || 0}
              avgTrustScore={healthData?.avgTrustScore || 0}
              driftDetected={healthData?.driftDetected || false}
              loading={loading}
            />
          </div>
        </section>

        {/* Section 4: Alerts Panel */}
        <section>
          <AiAlertsPanel
            warnings={healthData?.warnings || []}
            recommendation={healthData?.recommendation || ''}
            loading={loading}
          />
        </section>

        {/* Footer Info */}
        <section className="pt-4">
          <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700">
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-white mb-1">
                  About AI Monitoring
                </h4>
                <p className="text-xs text-surface-400 leading-relaxed">
                  This dashboard provides real-time insights into AI pricing decisions, helping ensure 
                  fairness, transparency, and consistency. Regular monitoring helps maintain trust in 
                  automated pricing systems and enables quick response to potential issues. All metrics 
                  are calculated based on actual negotiation data and model behavior patterns.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AiMonitoringDashboard;