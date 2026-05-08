import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Activity, AlertCircle, Smile, Loader2, Sparkles, Coffee } from 'lucide-react';

const BurnoutTracker = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [tracker, setTracker] = useState(null);

  const fetchBurnoutTracker = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/futuristic/burnout`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setTracker(data.trackerData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBurnoutTracker();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <Heart className="text-rose-400 w-9 h-9" />
            {t('emotional_burnout_tracker', 'AI Emotional Learning & Burnout Tracker')}
          </h1>
          <p className="text-slate-400 text-lg">
            {t('burnout_tracker_desc', 'Track study fatigue, evaluate burnout probabilities, and access tailored cognitive wellness recommendations.')}
          </p>
        </div>
        <button
          onClick={fetchBurnoutTracker}
          disabled={loading}
          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl border border-rose-500/30 transition-all flex items-center gap-2 cursor-pointer text-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Coffee className="w-4 h-4" />}
          {t('recompute_wellness', 'Re-Analyze Wellness')}
        </button>
      </header>

      {loading && (
        <div className="glass-card h-96 flex flex-col items-center justify-center text-center text-rose-400">
          <Loader2 className="w-12 h-12 animate-spin mb-4" />
          <p className="animate-pulse text-lg">{t('syncing_emotional_telem', 'Measuring sleep variables, completed study velocity, and focus exhaustion ratios...')}</p>
        </div>
      )}

      {!tracker && !loading && (
        <div className="glass-card h-96 flex flex-col items-center justify-center text-center text-slate-400">
          <AlertCircle className="w-16 h-16 mb-4 opacity-20 text-rose-400 animate-pulse" />
          <p>{t('no_burnout_tracker_data', 'Failed to calculate wellness indexes. Please check database tables connection or retry.')}</p>
        </div>
      )}

      {tracker && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          
          {/* Exhaustion Summary Panel */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Burnout Meter widget */}
            <div className="glass-card relative overflow-hidden bg-gradient-to-br from-white/5 to-transparent flex flex-col items-center p-6 text-center">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5 mb-4">
                <AlertCircle className="w-4 h-4" />
                Burnout Probability
              </span>

              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.05)" strokeWidth="7" fill="transparent" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="42" 
                    stroke={tracker.burnout_probability > 60 ? "#f43f5e" : tracker.burnout_probability > 35 ? "#f59e0b" : "#10b981"} 
                    strokeWidth="7" 
                    fill="transparent" 
                    strokeDasharray={263.89}
                    strokeDashoffset={263.89 - (263.89 * tracker.burnout_probability) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-4xl font-extrabold text-white">{tracker.burnout_probability}%</span>
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold mt-0.5">
                    {tracker.burnout_probability > 60 ? 'High Burnout' : tracker.burnout_probability > 35 ? 'Moderate' : 'Optimal Pace'}
                  </span>
                </div>
              </div>

              {/* Fatigue Status bar */}
              <div className="w-full grid grid-cols-2 gap-3.5 mt-6">
                <div className="bg-black/20 p-3 rounded-xl border border-white/5 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fatigue Level</span>
                  <span className={`text-base font-extrabold mt-1 uppercase ${
                    tracker.fatigue_level === 'High' || tracker.fatigue_level === 'Critical' ? 'text-rose-400' : tracker.fatigue_level === 'Moderate' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {tracker.fatigue_level}
                  </span>
                </div>

                <div className="bg-black/20 p-3 rounded-xl border border-white/5 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Focus Capacity</span>
                  <span className="text-base font-extrabold text-indigo-400 mt-1 uppercase">
                    {tracker.focus_capacity}%
                  </span>
                </div>
              </div>

            </div>

            {/* Micro-break wellness quotes */}
            <div className="glass-card bg-indigo-500/5 border-indigo-500/10">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Activity className="w-4 h-4" />
                Study Wellness Diagnostics
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your brain capacity operates at <span className="font-bold text-white">{tracker.focus_capacity}%</span> retention strength. Maintaining consecutive streaks exceeding 3 weeks requires structured block rests.
              </p>
            </div>

          </div>

          {/* Actionable Recommendations Columns */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Cognitive advice */}
            <div className="glass-card">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Smile className="text-emerald-400 w-5 h-5" />
                Tailored Cognitive Wellness Insights
              </h3>
              <div className="space-y-3">
                {tracker.wellness_insights?.map((insight, idx) => (
                  <div key={idx} className="flex gap-3 text-xs text-slate-300 bg-black/20 p-3.5 rounded-xl border border-white/5">
                    <span className="text-emerald-400 font-bold mt-0.5">•</span>
                    <span className="leading-relaxed">{insight}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Motivational hacks */}
            <div className="glass-card">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="text-violet-400 w-5 h-5" />
                Instant Motivational Hacks
              </h3>
              <div className="space-y-3">
                {tracker.motivational_hacks?.map((hack, idx) => (
                  <div key={idx} className="flex gap-3 text-xs text-slate-300 bg-black/20 p-3.5 rounded-xl border border-white/5">
                    <span className="text-violet-400 font-bold mt-0.5">✓</span>
                    <span className="leading-relaxed">{hack}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default BurnoutTracker;
