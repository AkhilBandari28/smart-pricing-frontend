import { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Info, 
  Shield, 
  TrendingUp, 
  ChevronDown,
  RefreshCw,
  Loader2,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import HeatmapCell from '../../components/admin/HeatmapCell';
import { adminAPI } from '../../services/api';

// Mock data generator for when API is not available
const generateMockData = (trustScore = 50) => {
  const priceRatios = [0.75, 0.80, 0.85, 0.88, 0.90, 0.92, 0.94, 0.96, 0.98, 1.00];
  
  // Trust score affects the threshold - higher trust = more lenient AI
  const trustFactor = trustScore / 100;
  
  return priceRatios.map(ratio => {
    // Base probabilities that shift based on price ratio and trust
    let acceptBase = Math.max(0, (ratio - 0.75) * 3.5);
    let rejectBase = Math.max(0, (0.95 - ratio) * 2);
    
    // Trust score adjustments
    acceptBase = Math.min(1, acceptBase + (trustFactor * 0.15));
    rejectBase = Math.max(0, rejectBase - (trustFactor * 0.1));
    
    // Normalize
    const total = acceptBase + rejectBase;
    const counterBase = Math.max(0, 1 - total);
    
    // Final probabilities with some randomness
    const accept = Math.min(0.95, Math.max(0.02, acceptBase + (Math.random() * 0.05)));
    const reject = Math.min(0.95, Math.max(0.02, rejectBase + (Math.random() * 0.05)));
    const counter = Math.max(0.02, 1 - accept - reject);
    
    // Normalize to ensure sum = 1
    const sum = accept + reject + counter;
    
    return {
      priceRatio: ratio,
      acceptProbability: accept / sum,
      counterProbability: counter / sum,
      rejectProbability: reject / sum,
    };
  });
};

const PriceSensitivityDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [trustScore, setTrustScore] = useState(50);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isUsingMockData, setIsUsingMockData] = useState(false);

  const trustScoreOptions = [30, 50, 70, 90];

  // Fetch data or generate mock
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Try to fetch from API
        if (adminAPI.getPriceSensitivity) {
          const response = await adminAPI.getPriceSensitivity(selectedProduct?.id, trustScore);
          const apiData = response.data?.data || response.data;
          if (apiData && apiData.length > 0) {
            setData(apiData);
            setIsUsingMockData(false);
            return;
          }
        }
        
        // Fallback to mock data
        setData(generateMockData(trustScore));
        setIsUsingMockData(true);
      } catch (error) {
        console.error('Failed to fetch price sensitivity data:', error);
        // Use mock data on error
        setData(generateMockData(trustScore));
        setIsUsingMockData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [trustScore, selectedProduct]);

  // Calculate key insights
  const insights = useMemo(() => {
    if (data.length === 0) return null;

    // Find optimal price ratio (highest accept probability)
    const optimal = data.reduce((best, current) => 
      current.acceptProbability > best.acceptProbability ? current : best
    , data[0]);

    // Find threshold where accept > reject
    const threshold = data.find(d => d.acceptProbability > d.rejectProbability) || data[data.length - 1];

    // Find counter sweet spot (highest counter probability)
    const counterSweet = data.reduce((best, current) => 
      current.counterProbability > best.counterProbability ? current : best
    , data[0]);

    return { optimal, threshold, counterSweet };
  }, [data]);

  const handleRefresh = () => {
    setData(generateMockData(trustScore));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-accent-500 animate-spin mx-auto mb-4" />
          <p className="text-surface-400">Loading price sensitivity data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl 
                              flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl font-display font-bold text-white">
                  Price Sensitivity Analysis
                </h1>
              </div>
              <p className="text-surface-400">
                Visualize AI decision probabilities across different price points
              </p>
              {isUsingMockData && (
                <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-amber-500/20 
                               text-amber-400 rounded text-xs">
                  <Info className="w-3 h-3" />
                  Using simulated data
                </span>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Trust Score Selector */}
              <div className="relative">
                <label className="block text-xs text-surface-500 mb-1">Simulate Trust Score</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                  <select
                    value={trustScore}
                    onChange={(e) => setTrustScore(parseInt(e.target.value))}
                    className="appearance-none bg-surface-800 border border-surface-700 rounded-lg 
                             pl-9 pr-10 py-2.5 text-white text-sm focus:ring-2 focus:ring-accent-500 
                             focus:border-transparent cursor-pointer min-w-[140px]"
                  >
                    {trustScoreOptions.map(score => (
                      <option key={score} value={score}>
                        Trust: {score}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
                </div>
              </div>

              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-4 py-2.5 bg-surface-800 border border-surface-700 
                         rounded-lg text-surface-300 hover:text-white hover:bg-surface-700 transition-colors mt-5"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Insights */}
        {insights && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                    <Target className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">Optimal Price Point</p>
                    <p className="text-xl font-bold text-emerald-400">
                      {Math.round(insights.optimal.priceRatio * 100)}% of base
                    </p>
                    <p className="text-xs text-surface-500">
                      {Math.round(insights.optimal.acceptProbability * 100)}% accept rate
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                    <Zap className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">Counter Offer Zone</p>
                    <p className="text-xl font-bold text-amber-400">
                      {Math.round(insights.counterSweet.priceRatio * 100)}% of base
                    </p>
                    <p className="text-xs text-surface-500">
                      {Math.round(insights.counterSweet.counterProbability * 100)}% counter rate
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">Accept Threshold</p>
                    <p className="text-xl font-bold text-blue-400">
                      {Math.round(insights.threshold.priceRatio * 100)}%+ recommended
                    </p>
                    <p className="text-xs text-surface-500">
                      Higher offers increase success
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Heatmap */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-accent-500" />
                  AI Decision Probability Heatmap
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Heatmap Grid */}
                <div className="overflow-x-auto">
                  <div className="min-w-[600px]">
                    {/* X-axis labels */}
                    <div className="grid gap-2 mb-2" style={{ gridTemplateColumns: `80px repeat(${data.length}, 1fr)` }}>
                      <div className="text-xs text-surface-500 text-center py-2">Decision</div>
                      {data.map((d, i) => (
                        <div key={i} className="text-xs text-surface-400 text-center py-2">
                          {Math.round(d.priceRatio * 100)}%
                        </div>
                      ))}
                    </div>

                    {/* Accept Row */}
                    <div className="grid gap-2 mb-2" style={{ gridTemplateColumns: `80px repeat(${data.length}, 1fr)` }}>
                      <div className="flex items-center text-sm font-medium text-emerald-400">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2" />
                        Accept
                      </div>
                      {data.map((d, i) => (
                        <HeatmapCell
                          key={i}
                          value={d.acceptProbability}
                          type="accept"
                          priceRatio={d.priceRatio}
                          allProbabilities={{
                            accept: d.acceptProbability,
                            counter: d.counterProbability,
                            reject: d.rejectProbability
                          }}
                        />
                      ))}
                    </div>

                    {/* Counter Row */}
                    <div className="grid gap-2 mb-2" style={{ gridTemplateColumns: `80px repeat(${data.length}, 1fr)` }}>
                      <div className="flex items-center text-sm font-medium text-amber-400">
                        <span className="w-2 h-2 bg-amber-500 rounded-full mr-2" />
                        Counter
                      </div>
                      {data.map((d, i) => (
                        <HeatmapCell
                          key={i}
                          value={d.counterProbability}
                          type="counter"
                          priceRatio={d.priceRatio}
                          allProbabilities={{
                            accept: d.acceptProbability,
                            counter: d.counterProbability,
                            reject: d.rejectProbability
                          }}
                        />
                      ))}
                    </div>

                    {/* Reject Row */}
                    <div className="grid gap-2" style={{ gridTemplateColumns: `80px repeat(${data.length}, 1fr)` }}>
                      <div className="flex items-center text-sm font-medium text-rose-400">
                        <span className="w-2 h-2 bg-rose-500 rounded-full mr-2" />
                        Reject
                      </div>
                      {data.map((d, i) => (
                        <HeatmapCell
                          key={i}
                          value={d.rejectProbability}
                          type="reject"
                          priceRatio={d.priceRatio}
                          allProbabilities={{
                            accept: d.acceptProbability,
                            counter: d.counterProbability,
                            reject: d.rejectProbability
                          }}
                        />
                      ))}
                    </div>

                    {/* X-axis title */}
                    <div className="text-center mt-4 text-sm text-surface-500">
                      Price Ratio (Offered Price / Base Price)
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-6 pt-6 border-t border-surface-700">
                  <p className="text-xs text-surface-500 mb-3">Probability Intensity</p>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        <div className="w-4 h-4 bg-emerald-100 rounded-sm" />
                        <div className="w-4 h-4 bg-emerald-300 rounded-sm" />
                        <div className="w-4 h-4 bg-emerald-500 rounded-sm" />
                      </div>
                      <span className="text-xs text-surface-400">Accept (Low → High)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        <div className="w-4 h-4 bg-amber-100 rounded-sm" />
                        <div className="w-4 h-4 bg-amber-300 rounded-sm" />
                        <div className="w-4 h-4 bg-amber-500 rounded-sm" />
                      </div>
                      <span className="text-xs text-surface-400">Counter (Low → High)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        <div className="w-4 h-4 bg-rose-100 rounded-sm" />
                        <div className="w-4 h-4 bg-rose-300 rounded-sm" />
                        <div className="w-4 h-4 bg-rose-500 rounded-sm" />
                      </div>
                      <span className="text-xs text-surface-400">Reject (Low → High)</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Explanation Panel */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="w-4 h-4 text-blue-500" />
                  Understanding This Chart
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-white mb-2">What is Price Ratio?</h4>
                  <p className="text-xs text-surface-400 leading-relaxed">
                    Price ratio represents how much a customer offers compared to the base price. 
                    For example, 90% means the customer is offering 90% of the listed price.
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-white mb-2">How AI Decides</h4>
                  <p className="text-xs text-surface-400 leading-relaxed">
                    The AI evaluates each offer based on the price ratio, customer trust score, 
                    negotiation history, and market conditions to determine the best response.
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-white mb-2">Trust Score Impact</h4>
                  <p className="text-xs text-surface-400 leading-relaxed">
                    Higher trust scores make the AI more lenient. Customers with good history 
                    get better acceptance rates at the same price points.
                  </p>
                </div>

                <div className="pt-4 border-t border-surface-700">
                  <h4 className="text-sm font-medium text-white mb-2">Reading the Heatmap</h4>
                  <ul className="text-xs text-surface-400 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full mt-1 flex-shrink-0" />
                      <span>Darker green = higher chance of acceptance</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mt-1 flex-shrink-0" />
                      <span>Darker yellow = AI likely to counter-offer</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-2 h-2 bg-rose-500 rounded-full mt-1 flex-shrink-0" />
                      <span>Darker red = high rejection probability</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-surface-700">
                  <h4 className="text-sm font-medium text-white mb-2">Business Insights</h4>
                  <p className="text-xs text-surface-400 leading-relaxed">
                    Use this visualization to understand pricing dynamics, train sales teams, 
                    and optimize AI parameters for better conversion rates.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Data Table */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-base">Detailed Probability Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-700">
                    <th className="text-left py-3 px-4 text-xs font-medium text-surface-500 uppercase">
                      Price Ratio
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-emerald-400 uppercase">
                      Accept %
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-amber-400 uppercase">
                      Counter %
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-rose-400 uppercase">
                      Reject %
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-medium text-surface-500 uppercase">
                      Recommendation
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, index) => {
                    const maxProb = Math.max(row.acceptProbability, row.counterProbability, row.rejectProbability);
                    const recommendation = maxProb === row.acceptProbability ? 'Good Offer' :
                                          maxProb === row.counterProbability ? 'Negotiable' : 'Too Low';
                    const recColor = maxProb === row.acceptProbability ? 'text-emerald-400' :
                                    maxProb === row.counterProbability ? 'text-amber-400' : 'text-rose-400';
                    
                    return (
                      <tr key={index} className="border-b border-surface-800 hover:bg-surface-800/50">
                        <td className="py-3 px-4 text-sm font-medium text-white">
                          {Math.round(row.priceRatio * 100)}%
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-sm font-medium text-emerald-400">
                            {Math.round(row.acceptProbability * 100)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-sm font-medium text-amber-400">
                            {Math.round(row.counterProbability * 100)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-sm font-medium text-rose-400">
                            {Math.round(row.rejectProbability * 100)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`text-sm font-medium ${recColor}`}>
                            {recommendation}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PriceSensitivityDashboard;