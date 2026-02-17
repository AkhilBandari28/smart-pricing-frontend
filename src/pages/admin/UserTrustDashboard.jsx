import { useState } from 'react';
import { 
  Search, 
  Shield, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Brain,
  Loader2,
  User,
  Calendar,
  Hash
} from 'lucide-react';
import { trustAPI } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import Button from '../../components/common/Button';

const UserTrustDashboard = () => {
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!userId.trim()) {
      setError('Please enter a User ID');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await trustAPI.getUserHistory(userId);
      const data = response.data?.data || response.data || [];
      
      if (Array.isArray(data) && data.length > 0) {
        setHistory(data);
        const latestScore = data[0]?.newScore || 50;
        setUserData({
          userId: userId,
          currentScore: latestScore,
          totalChanges: data.length
        });
      } else {
        setHistory([]);
        setUserData({ userId: userId, currentScore: 50, totalChanges: 0 });
      }
    } catch (err) {
      console.error('Failed to fetch user trust history:', err);
      setError(err.response?.data?.message || 'Failed to fetch user data');
      setUserData(null);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const getTrustLevel = (score) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-emerald-500', bg: 'bg-emerald-500/20' };
    if (score >= 60) return { label: 'Good', color: 'text-blue-500', bg: 'bg-blue-500/20' };
    if (score >= 40) return { label: 'Fair', color: 'text-amber-500', bg: 'bg-amber-500/20' };
    if (score >= 20) return { label: 'Low', color: 'text-orange-500', bg: 'bg-orange-500/20' };
    return { label: 'Poor', color: 'text-rose-500', bg: 'bg-rose-500/20' };
  };

  const getChangeIcon = (change) => {
    if (change > 0) return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 text-rose-500" />;
    return <Minus className="w-4 h-4 text-surface-500" />;
  };

  const isAiRelated = (reason) => {
    const aiKeywords = ['AI', 'NEGOTIATION', 'COUNTER', 'ACCEPTED', 'REJECTED'];
    return aiKeywords.some(keyword => reason?.toUpperCase().includes(keyword));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface-900 via-primary-950 to-surface-900">
      {/* Header */}
      <div className="bg-surface-900/50 border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl 
                          flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-display font-bold text-white">
              User Trust Management
            </h1>
          </div>
          <p className="text-surface-400">
            Search and view trust history for any user
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Form */}
        <Card className="mb-8">
          <CardContent className="py-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Enter User ID"
                  className="w-full pl-10 pr-4 py-3 bg-surface-800 border border-surface-700 rounded-lg
                           text-white placeholder-surface-500 focus:ring-2 focus:ring-accent-500 
                           focus:border-transparent"
                />
              </div>
              <Button type="submit" disabled={loading} className="px-8">
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </form>
            {error && (
              <p className="mt-3 text-sm text-rose-500">{error}</p>
            )}
          </CardContent>
        </Card>

        {/* User Info Card */}
        {userData && (
          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            <Card className="lg:col-span-1">
              <CardContent className="py-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-surface-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-surface-400" />
                  </div>
                  <p className="text-sm text-surface-500 mb-1">User ID</p>
                  <p className="text-xl font-bold text-white mb-4">#{userData.userId}</p>
                  
                  <div className="pt-4 border-t border-surface-700">
                    <p className="text-sm text-surface-500 mb-2">Current Trust Score</p>
                    <div className="relative w-24 h-24 mx-auto">
                      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-surface-700"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${(userData.currentScore / 100) * 251} 251`}
                          strokeLinecap="round"
                          className={getTrustLevel(userData.currentScore).color}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-white">{userData.currentScore}</span>
                      </div>
                    </div>
                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium 
                                   ${getTrustLevel(userData.currentScore).bg} 
                                   ${getTrustLevel(userData.currentScore).color}`}>
                      {getTrustLevel(userData.currentScore).label}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-emerald-500/10 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-emerald-500">
                      {history.filter(h => h.changeAmount > 0).length}
                    </p>
                    <p className="text-xs text-surface-500">Positive Changes</p>
                  </div>
                  <div className="text-center p-4 bg-rose-500/10 rounded-xl">
                    <TrendingDown className="w-6 h-6 text-rose-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-rose-500">
                      {history.filter(h => h.changeAmount < 0).length}
                    </p>
                    <p className="text-xs text-surface-500">Negative Changes</p>
                  </div>
                  <div className="text-center p-4 bg-blue-500/10 rounded-xl">
                    <Hash className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-500">{history.length}</p>
                    <p className="text-xs text-surface-500">Total Changes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* History Table */}
        {userData && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-accent-500" />
                Trust History Audit Log
              </CardTitle>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <div className="text-center py-12 text-surface-500">
                  No trust history found for this user
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-surface-700">
                        <th className="text-left py-3 px-4 text-xs font-medium text-surface-500 uppercase">Date</th>
                        <th className="text-left py-3 px-4 text-xs font-medium text-surface-500 uppercase">Reason</th>
                        <th className="text-center py-3 px-4 text-xs font-medium text-surface-500 uppercase">Change</th>
                        <th className="text-center py-3 px-4 text-xs font-medium text-surface-500 uppercase">New Score</th>
                        <th className="text-center py-3 px-4 text-xs font-medium text-surface-500 uppercase">Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((entry, index) => (
                        <tr key={index} className="border-b border-surface-800 hover:bg-surface-800/50">
                          <td className="py-3 px-4 text-sm text-surface-400">
                            {formatDate(entry.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-white">{entry.reason || 'N/A'}</span>
                              {isAiRelated(entry.reason) && (
                                <Brain className="w-4 h-4 text-violet-500" />
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1">
                              {getChangeIcon(entry.changeAmount)}
                              <span className={`text-sm font-medium ${
                                entry.changeAmount > 0 ? 'text-emerald-500' : 
                                entry.changeAmount < 0 ? 'text-rose-500' : 'text-surface-500'
                              }`}>
                                {entry.changeAmount > 0 ? '+' : ''}{entry.changeAmount}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`text-sm font-bold ${getTrustLevel(entry.newScore).color}`}>
                              {entry.newScore}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center text-sm text-surface-500">
                            {entry.referenceId ? `#${entry.referenceId}` : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!userData && !loading && (
          <div className="text-center py-16">
            <Shield className="w-16 h-16 text-surface-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Search for a User</h3>
            <p className="text-surface-400">Enter a User ID above to view their trust history</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserTrustDashboard;