import { useState, useEffect } from 'react';
import { TrendingUp, Target, Loader2, Award, BookOpen, Clock, Activity } from 'lucide-react';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/analytics`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(resData => {
        setData(resData);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <TrendingUp className="text-emerald-400" /> Professional Progress Analytics
        </h1>
        <p className="text-slate-400">Track and visualize your development milestones, career matches, and XP goals.</p>
      </header>

      {/* Grid containing custom-engineered charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SKILLS CHART (HIGH-FIDELITY GRADIENT BARS WITH CSS MICROS) */}
        <div className="glass-card p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> Technical Skills Mastery
            </h2>
            <p className="text-xs text-slate-400 mt-1">Syllabus completion percentage across identified technical pillars.</p>
          </div>

          <div className="space-y-5 pt-2">
            {data.skills?.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-200">{item.name}</span>
                  <span className="text-emerald-400 font-extrabold">{item.progress}%</span>
                </div>
                {/* Visual bar tracker */}
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
                  <div 
                    className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${item.progress}%` }}
                  />
                  {/* Glowing end node */}
                  <div 
                    className="absolute top-0 h-full w-2 bg-white blur-xs transition-all duration-1000 ease-out"
                    style={{ left: `calc(${item.progress}% - 4px)` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CAREER MATCH CHART (STUNNING METRIC RADIALS / STACK METERS) */}
        <div className="glass-card p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-violet-400" /> Best Fit Careers
            </h2>
            <p className="text-xs text-slate-400 mt-1">Mathematical matching scores compiled by your profile interest loops.</p>
          </div>

          <div className="space-y-5 pt-2">
            {data.careerMatch?.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-200">{item.career}</span>
                  <span className="text-violet-400 font-extrabold">{item.score}% Match</span>
                </div>
                {/* Visual bar tracker */}
                <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${item.score}%` }}
                  />
                  {/* Glowing end node */}
                  <div 
                    className="absolute top-0 h-full w-2 bg-white blur-xs transition-all duration-1000 ease-out"
                    style={{ left: `calc(${item.score}% - 4px)` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ADDITIONAL ENGAGEMENT GRID FOR SENSATIONAL BRAND VALUE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/10 rounded-2xl flex items-center gap-4 hover:scale-[1.02] transition-transform">
          <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Active Roadmaps</span>
            <span className="text-2xl font-extrabold text-white">4 Milestones</span>
          </div>
        </div>

        <div className="p-5 bg-gradient-to-br from-blue-500/10 to-violet-500/5 border border-blue-500/10 rounded-2xl flex items-center gap-4 hover:scale-[1.02] transition-transform">
          <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Learning Commitment</span>
            <span className="text-2xl font-extrabold text-white">16.5 Hours / wk</span>
          </div>
        </div>

        <div className="p-5 bg-gradient-to-br from-purple-500/10 to-indigo-500/5 border border-purple-500/10 rounded-2xl flex items-center gap-4 hover:scale-[1.02] transition-transform">
          <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Productivity Level</span>
            <span className="text-2xl font-extrabold text-white">92% Engagement</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
