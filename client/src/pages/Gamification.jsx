import { useState, useEffect } from 'react';
import { Award, Zap, Shield, Loader2, ArrowUpCircle } from 'lucide-react';

const Gamification = () => {
  const [rewards, setRewards] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRewards = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setRewards(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-10 h-10 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!rewards) return null;

  // Calculate XP threshold for current/next level
  // Level 1: 0 - 99 XP
  // Level 2: 100 - 249 XP
  // Level 3: 250 - 499 XP
  // Level 4: 500 - 999 XP
  // Level 5: 1000+ XP
  const getLevelThresholds = (xp) => {
    if (xp >= 1000) return { min: 1000, max: 10000, next: "Max Level" };
    if (xp >= 500) return { min: 500, max: 1000, next: "Lvl 5 (1000 XP)" };
    if (xp >= 250) return { min: 250, max: 500, next: "Lvl 4 (500 XP)" };
    if (xp >= 100) return { min: 100, max: 250, next: "Lvl 3 (250 XP)" };
    return { min: 0, max: 100, next: "Lvl 2 (100 XP)" };
  };

  const bounds = getLevelThresholds(rewards.xp);
  const levelProgress = ((rewards.xp - bounds.min) / (bounds.max - bounds.min)) * 100;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <Award className="text-emerald-400" /> Trophy Room & Rewards
        </h1>
        <p className="text-slate-400">Track your level, daily learning streaks, and visual career badges.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile / Level Status Card */}
        <div className="glass-card flex flex-col justify-between md:col-span-1 h-full min-h-[220px]">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium mb-1">Your Level</span>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-white">{rewards.level}</span>
              <span className="text-sm font-semibold text-emerald-400">PRO COACH</span>
            </div>
          </div>

          <div className="space-y-2 pt-6">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400">{rewards.xp} XP Cumulative</span>
              <span className="text-emerald-400">{bounds.next}</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-white/5">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-1000"
                style={{ width: `${Math.min(100, levelProgress)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak Stats Card */}
        <div className="glass-card flex items-center justify-between md:col-span-1 h-full min-h-[220px]">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">Daily Streak</span>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-extrabold text-amber-400">{rewards.streak}</span>
              <span className="text-sm font-semibold text-amber-500">DAYS</span>
            </div>
            <p className="text-xs text-slate-400 pt-3">Keep using the Career Coach daily to protect your streak!</p>
          </div>
          <Zap className="w-16 h-16 text-amber-400 animate-pulse bg-amber-500/10 p-3.5 rounded-2xl border border-amber-500/20" />
        </div>

        {/* Badge / Trophy Tracker Card */}
        <div className="glass-card flex items-center justify-between md:col-span-1 h-full min-h-[220px]">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">Earned Badges</span>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-extrabold text-blue-400">{rewards.badges?.length || 0}</span>
              <span className="text-sm font-semibold text-blue-500">COLLECTED</span>
            </div>
            <p className="text-xs text-slate-400 pt-3">Analyze resumes and complete interviews to unlock custom awards.</p>
          </div>
          <Shield className="w-16 h-16 text-blue-400 bg-blue-500/10 p-3.5 rounded-2xl border border-blue-500/20" />
        </div>
      </div>

      {/* Badges Collection Grid */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap className="text-emerald-400 w-5 h-5" /> Badges Collection
        </h2>

        {rewards.badges?.length === 0 ? (
          <div className="glass-card text-center py-16 text-slate-400">
            <p>You haven't unlocked any badges yet. Complete a mock interview or check your resume to unlock your first trophy!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {rewards.badges?.map((badge, idx) => (
              <div key={idx} className="glass-card flex flex-col items-center text-center p-6 border-emerald-500/15 relative overflow-hidden group hover:border-emerald-500/35 transition-all">
                {/* Floating shine effect */}
                <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-gradient-to-br from-emerald-500/0 via-white/5 to-emerald-500/0 -rotate-45 transition-transform duration-1000 group-hover:translate-x-1/2" />
                
                <span className="text-5xl mb-4 filter drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] group-hover:scale-110 transition-transform">
                  {badge.icon || '🏆'}
                </span>
                <h3 className="font-bold text-white text-base mb-1">{badge.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{badge.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* XP System Explainer Table */}
      <div className="glass-card">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <ArrowUpCircle className="text-blue-400 w-5 h-5" /> How to Earn XP
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead>
              <tr className="border-b border-white/10 text-xs font-bold uppercase text-slate-400">
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Reward Points</th>
                <th className="py-3 px-4">Frequency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-white">Perform GitHub Code Audit</td>
                <td className="py-3.5 px-4 text-emerald-400 font-bold">+30 XP</td>
                <td className="py-3.5 px-4">Per Scan</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-white">Complete AI Mock Interview</td>
                <td className="py-3.5 px-4 text-emerald-400 font-bold">Up to +100 XP <span className="text-slate-500 text-xs">(Score * 10 XP)</span></td>
                <td className="py-3.5 px-4">Per Interview</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-white">Analyze Resume OCR</td>
                <td className="py-3.5 px-4 text-emerald-400 font-bold">+30 XP</td>
                <td className="py-3.5 px-4">Per Resume</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-white">Generate Career Roadmap</td>
                <td className="py-3.5 px-4 text-emerald-400 font-bold">+50 XP</td>
                <td className="py-3.5 px-4">Per Roadmap</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Gamification;
