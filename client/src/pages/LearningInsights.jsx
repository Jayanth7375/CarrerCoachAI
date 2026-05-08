import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Award, Calendar, CheckCircle2, Circle, Clock, Flame, Loader2, Sparkles, TrendingUp } from 'lucide-react';

const LearningInsights = () => {
  const [stats, setStats] = useState({
    study_hours: 0,
    completed_tasks: 0,
    streak: 1,
    challenge_completions: 0,
    total_tasks: 0
  });
  const [plannerData, setPlannerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlannerAndInsights = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // 1. Fetch study plans to count total and completed tasks
        const plannerRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const plannerData = await plannerRes.json();
        const studyPlans = plannerData.studyPlans || [];
        setPlannerData(studyPlans);

        // Count totals
        const total = studyPlans.length;
        const completed = studyPlans.filter(p => p.completed).length;

        // 2. Fetch rewards for XP, Streak and Level
        const rewardsRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const rewardsData = await rewardsRes.json();
        
        // 3. Fetch predictions (checks cached scores as well)
        const predictionRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/learning-behavior`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const predictionData = await predictionRes.json();

        setStats({
          study_hours: predictionData.study_hours || Math.round(completed * 2.5) || 2,
          completed_tasks: completed,
          total_tasks: total,
          streak: rewardsData.streak || 1,
          challenge_completions: predictionData.challenge_scores?.length || 0
        });

      } catch (err) {
        console.error("Error loading learning insights:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPlannerAndInsights();
  }, []);

  // Compute stats metrics
  const completionPercentage = stats.total_tasks > 0 
    ? Math.round((stats.completed_tasks / stats.total_tasks) * 100) 
    : 0;

  // Chart seed data
  const weeklyActivityData = [
    { day: 'Mon', completed: Math.min(stats.completed_tasks, 1), hours: stats.study_hours > 3 ? 1.5 : 0.5 },
    { day: 'Tue', completed: stats.completed_tasks > 1 ? 1 : 0, hours: stats.study_hours > 5 ? 2.0 : 0.8 },
    { day: 'Wed', completed: stats.completed_tasks > 2 ? 2 : 0, hours: stats.study_hours > 8 ? 2.5 : 1.2 },
    { day: 'Thu', completed: stats.completed_tasks > 3 ? 1 : 0, hours: stats.study_hours > 10 ? 1.8 : 0.6 },
    { day: 'Fri', completed: stats.completed_tasks > 4 ? 1 : 0, hours: stats.study_hours > 12 ? 2.2 : 1.0 },
    { day: 'Sat', completed: stats.completed_tasks > 5 ? stats.completed_tasks - 5 : 0, hours: stats.study_hours > 15 ? 3.0 : 1.5 }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="text-blue-400 w-8 h-8" /> Learning Insights
          </h1>
          <p className="text-slate-400 mt-1">Visualize your active study schedules, completed roadmaps, and streak charts.</p>
        </div>
        <Link 
          to="/predictions" 
          className="px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Sparkles className="w-5 h-5" /> View AI Predictions
        </Link>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <Loader2 className="w-12 h-12 animate-spin mb-4 text-blue-400" />
          <p className="text-base font-medium">Aggregating study statistics and loading metrics...</p>
        </div>
      ) : (
        <>
          {/* Statistics widgets */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Study Hours */}
            <div className="glass-card flex items-center gap-4">
              <div className="p-4 bg-blue-500/10 text-blue-400 rounded-2xl shrink-0">
                <Clock className="w-7 h-7" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Study Hours</span>
                <span className="block text-3xl font-extrabold text-white">{stats.study_hours} hrs</span>
              </div>
            </div>

            {/* Completed Tasks */}
            <div className="glass-card flex items-center gap-4">
              <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Completed Tasks</span>
                <span className="block text-3xl font-extrabold text-white">
                  {stats.completed_tasks} <span className="text-sm font-semibold text-slate-500">/ {stats.total_tasks}</span>
                </span>
              </div>
            </div>

            {/* Study Streak */}
            <div className="glass-card flex items-center gap-4">
              <div className="p-4 bg-rose-500/10 text-rose-400 rounded-2xl shrink-0">
                <Flame className="w-7 h-7 animate-pulse" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Learning Streak</span>
                <span className="block text-3xl font-extrabold text-white">{stats.streak} days</span>
              </div>
            </div>

            {/* Task completions Percentage */}
            <div className="glass-card flex items-center gap-4">
              <div className="p-4 bg-violet-500/10 text-violet-400 rounded-2xl shrink-0">
                <Award className="w-7 h-7" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Completion Rate</span>
                <span className="block text-3xl font-extrabold text-white">{completionPercentage}%</span>
              </div>
            </div>
          </div>

          {/* Recharts Graphical Visualizations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Completion Rates Line Graph */}
            <div className="glass-card space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Clock className="text-blue-400 w-5 h-5" /> Weekly Hours Studied
              </h3>
              <p className="text-xs text-slate-400">Approximate hours dedicated to processing planner tasks and daily roadmaps.</p>
              
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyActivityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                    <Line type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Task completion rates Bar Graph */}
            <div className="glass-card space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="text-emerald-400 w-5 h-5" /> Micro-tasks Completed
              </h3>
              <p className="text-xs text-slate-400">Micro-task completions compiled throughout the current study planner schedules.</p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyActivityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                    <Bar dataKey="completed" fill="#10b981" radius={[4, 4, 0, 0]}>
                      {weeklyActivityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.completed > 0 ? '#10b981' : '#334155'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Active Study Schedules list */}
          <div className="glass-card space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="text-slate-400 w-5 h-5" /> Active Planner Schedule Tracks
            </h3>
            
            {plannerData.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-4">No schedule tracks configured yet. Settle topics in the Study Planner to see charts.</p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-2">
                {plannerData.slice(0, 5).map((plan) => (
                  <div key={plan.id} className="flex items-center justify-between p-3.5 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl transition-all">
                    <div className="flex items-center gap-3">
                      {plan.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-600 shrink-0" />
                      )}
                      <div>
                        <span className="block text-sm font-bold text-white leading-snug">{plan.title}</span>
                        <span className="block text-[11px] text-slate-500 mt-0.5">Due Date: {new Date(plan.end_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${plan.completed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                      {plan.completed ? 'Finished' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default LearningInsights;
