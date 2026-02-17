import { useState, useEffect } from 'react';
import { Brain, Scale, AlertTriangle, TrendingUp, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';

const AiDecisionStatsCard = ({ stats: propStats }) => {
  const [stats, setStats] = useState(propStats || null);
  const [loading, setLoading] = useState(!propStats);

  useEffect(() => {
    if (!propStats) {
      setTimeout(() => {
        setStats({
          ruleAccepted: 156,
          aiAccepted: 203,
          ruleRejected: 89,
          aiRejected: 67,
          conflicts: 34,
          aiWinRate: 78,
          totalDecisions: 380,
        });
        setLoading(false);
      }, 500);
    }
  }, [propStats]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-accent-500 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) return null;

  const conflictPercentage = ((stats.conflicts / stats.totalDecisions) * 100).toFixed(1);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-violet-500" />
            AI vs Rule Decisions
          </span>
          <span className="text-xs font-normal text-surface-500">Last 30 Days</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-emerald-500/10 rounded-xl">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Scale className="w-4 h-4 text-slate-500" />
                <span className="text-xs text-surface-500">Rule</span>
              </div>
              <p className="text-2xl font-bold text-emerald-500">{stats.ruleAccepted}</p>
              <p className="text-xs text-surface-500">Accepted</p>
            </div>
            
            <div className="text-center p-4 bg-violet-500/10 rounded-xl">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Brain className="w-4 h-4 text-violet-500" />
                <span className="text-xs text-surface-500">AI</span>
              </div>
              <p className="text-2xl font-bold text-violet-500">{stats.aiAccepted}</p>
              <p className="text-xs text-surface-500">Accepted</p>
            </div>
            
            <div className="text-center p-4 bg-amber-500/10 rounded-xl">
              <div className="flex items-center justify-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-surface-500">Conflicts</span>
              </div>
              <p className="text-2xl font-bold text-amber-500">{stats.conflicts}</p>
              <p className="text-xs text-surface-500">{conflictPercentage}%</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-surface-500">Decision Distribution</span>
              <span className="font-medium text-violet-500">
                AI wins {stats.aiWinRate}% of conflicts
              </span>
            </div>
            <div className="h-4 bg-surface-200 dark:bg-primary-700 rounded-full overflow-hidden flex">
              <div 
                className="bg-slate-500 h-full"
                style={{ width: `${(stats.ruleAccepted / stats.totalDecisions) * 100}%` }}
              />
              <div 
                className="bg-violet-500 h-full"
                style={{ width: `${(stats.aiAccepted / stats.totalDecisions) * 100}%` }}
              />
              <div 
                className="bg-amber-500 h-full"
                style={{ width: `${(stats.conflicts / stats.totalDecisions) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-surface-500">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-slate-500 rounded" /> Rule
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-violet-500 rounded" /> AI
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-amber-500 rounded" /> Conflicts
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-500/10 to-purple-500/10 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-violet-500/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-violet-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-primary-900 dark:text-surface-100">
                  AI Performance
                </p>
                <p className="text-xs text-surface-500">
                  {stats.aiAccepted - stats.ruleAccepted} more deals closed vs rules
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-violet-500">
                +{(((stats.aiAccepted - stats.ruleAccepted) / stats.ruleAccepted) * 100).toFixed(0)}%
              </p>
              <p className="text-xs text-surface-500">improvement</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AiDecisionStatsCard;