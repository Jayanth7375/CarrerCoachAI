import { useState, useEffect } from 'react';
import { Sparkles, AlertTriangle, ShieldAlert, CheckCircle, Brain, RefreshCw, Loader2, ArrowRight, BookOpen, Award, BarChart } from 'lucide-react';
import { Link } from 'react-router-dom';

const PredictionDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState('');

  const fetchPrediction = async (forceRegen = false) => {
    try {
      if (forceRegen) setRegenerating(true);
      else setLoading(true);

      setError('');
      const token = localStorage.getItem('token');
      const endpoint = forceRegen ? '/api/learning-behavior/predict' : '/api/learning-behavior';
      const method = forceRegen ? 'POST' : 'GET';

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${endpoint}`, {
        method,
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error('Failed to run learning behavior forecasts.');
      }

      const resData = await res.json();
      setData(resData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRegenerating(false);
    }
  };

  useEffect(() => {
    fetchPrediction();
  }, []);

  const handleRegen = () => {
    fetchPrediction(true);
  };

  // Dropout risk styling helpers
  const getRiskStyles = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'low':
        return {
          cardBg: 'bg-emerald-500/5 border-emerald-500/20',
          textGlow: 'text-emerald-400',
          bgGlow: 'bg-emerald-500/10',
          badge: 'bg-emerald-500/10 text-emerald-400',
          icon: <CheckCircle className="w-8 h-8 text-emerald-400" />
        };
      case 'medium':
        return {
          cardBg: 'bg-amber-500/5 border-amber-500/20',
          textGlow: 'text-amber-400',
          bgGlow: 'bg-amber-500/10',
          badge: 'bg-amber-500/10 text-amber-400',
          icon: <AlertTriangle className="w-8 h-8 text-amber-400" />
        };
      case 'high':
        return {
          cardBg: 'bg-rose-500/5 border-rose-500/20',
          textGlow: 'text-rose-400',
          bgGlow: 'bg-rose-500/10',
          badge: 'bg-rose-500/10 text-rose-400',
          icon: <ShieldAlert className="w-8 h-8 text-rose-400 animate-bounce" />
        };
      default:
        return {
          cardBg: 'bg-slate-500/5 border-slate-500/20',
          textGlow: 'text-slate-400',
          bgGlow: 'bg-slate-500/10',
          badge: 'bg-slate-500/10 text-slate-400',
          icon: <Brain className="w-8 h-8 text-slate-400" />
        };
    }
  };

  const riskStyle = data?.prediction ? getRiskStyles(data.prediction.dropout_risk) : null;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <Brain className="text-violet-400 w-8 h-8" /> AI Learning Behavior Forecasting
          </h1>
          <p className="text-slate-400 mt-1">Sourcing academic markers and compiling study predictive telemetry via Gemini.</p>
        </div>

        <button 
          onClick={handleRegen}
          disabled={loading || regenerating}
          className="px-5 py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl font-bold transition-all flex items-center gap-2 hover:scale-[1.01] active:scale-[0.99] cursor-pointer disabled:opacity-50"
        >
          {regenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-blue-400" /> Recalculating AI...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 text-slate-400 hover:rotate-180 transition-transform duration-500" /> Refresh Prediction
            </>
          )}
        </button>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <Loader2 className="w-12 h-12 animate-spin mb-4 text-blue-400" />
          <p className="text-base font-medium">Generating student analytical behavior matrix...</p>
        </div>
      ) : error ? (
        <div className="glass-card text-center py-16 text-slate-400">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <p className="text-white font-bold text-lg mb-2">Error Loading Forecasts</p>
          <p className="text-sm text-slate-400 max-w-md mx-auto">{error}</p>
        </div>
      ) : !data || !data.prediction ? (
        <div className="glass-card text-center py-20 text-slate-400 border border-dashed border-white/10 rounded-2xl">
          <Brain className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <p className="text-white font-bold text-lg mb-1">Incomplete Behavioral Log</p>
          <p className="text-sm text-slate-400 mb-6">Create active micro-tasks and record learning trends to compute forecasts.</p>
          <button 
            onClick={handleRegen}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg"
          >
            Trigger First Analysis
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Risk Card Indicator */}
          <div className={`glass-card p-6 md:p-8 ${riskStyle.cardBg} border relative overflow-hidden group`}>
            {/* Glowing background */}
            <div className={`absolute top-0 right-0 w-60 h-60 rounded-full ${riskStyle.bgGlow} blur-3xl opacity-30 -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-1000`}></div>
            
            <div className="relative flex flex-col md:flex-row items-start justify-between gap-6">
              <div className="flex items-start gap-5 flex-1">
                <div className={`p-4 rounded-2xl shrink-0 ${riskStyle.bgGlow}`}>
                  {riskStyle.icon}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Dropout Risk Probability</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${riskStyle.badge}`}>
                      {data.prediction.dropout_risk} Risk
                    </span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-white mt-1 leading-tight">Study Completion Prediction</h3>
                  <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">{data.prediction.dropout_reason}</p>
                </div>
              </div>

              {/* Learning stats box */}
              <div className="p-4 bg-black/20 border border-white/5 rounded-2xl w-full md:w-56 flex flex-wrap justify-between gap-4 shrink-0">
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Completing pace</span>
                  <span className="block text-lg font-extrabold text-white mt-0.5">{data.prediction.learning_speed}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Study Track Hours</span>
                  <span className="block text-lg font-extrabold text-blue-400 mt-0.5">{data.study_hours} Hours</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Learning Style and Weak Areas */}
            <div className="glass-card space-y-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="text-blue-400 w-5 h-5" /> Recommended Learning Style
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed bg-white/5 border border-white/5 p-4 rounded-xl italic">
                "{data.prediction.best_learning_style}"
              </p>

              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">Potential Skill Weaknesses</span>
                <div className="flex flex-wrap gap-2">
                  {data.prediction.weak_areas && data.prediction.weak_areas.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-lg text-xs font-bold">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Action Suggestions */}
            <div className="glass-card space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="text-violet-400 w-5 h-5" /> Strategic Activity Suggestions
              </h3>
              <p className="text-xs text-slate-400">Follow these customized study plans to maximize consistency and target weak sections.</p>
              
              <div className="space-y-2.5">
                {data.prediction.suggestions && data.prediction.suggestions.map((suggestion, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors">
                    <span className="flex items-center justify-center w-5 h-5 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 font-bold text-xs shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed">{suggestion}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick link to learning metrics */}
          <div className="flex justify-between items-center bg-white/5 p-5 border border-white/5 rounded-2xl">
            <div className="flex items-center gap-3">
              <BarChart className="text-emerald-400 w-6 h-6 shrink-0" />
              <div>
                <span className="block text-sm font-bold text-white leading-snug">Visual study tracking stats</span>
                <span className="block text-xs text-slate-500">Analyze raw completions and streak trends.</span>
              </div>
            </div>
            <Link 
              to="/insights" 
              className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl font-bold text-sm transition-all flex items-center gap-1 group"
            >
              Analyze Metrics 
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionDashboard;
