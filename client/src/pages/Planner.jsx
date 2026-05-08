import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar as CalendarIcon, Sparkles, Loader2, Plus, CheckCircle2, 
  Circle, AlertCircle, Clock, Check, ListTodo, CalendarRange 
} from 'lucide-react';

const Planner = () => {
  const [plans, setPlans] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // AI Planner Form state
  const [topic, setTopic] = useState('');
  const [generatingAI, setGeneratingAI] = useState(false);

  // Manual Task state
  const [manualTitle, setManualTitle] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualStart, setManualStart] = useState('');
  const [manualEnd, setManualEnd] = useState('');

  // Manual Deadline state
  const [deadlineTitle, setDeadlineTitle] = useState('');
  const [deadlineDue, setDeadlineDue] = useState('');

  // active sub-tab for creation
  const [creatorTab, setCreatorTab] = useState('ai'); // 'ai', 'manual', 'deadline'

  const token = localStorage.getItem('token');

  const fetchPlannerData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch planner details');
      setPlans(data.studyPlans || []);
      setDeadlines(data.deadlines || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlannerData();
  }, []);

  const handleToggleComplete = async (taskId, currentCompleted) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ taskId, completed: !currentCompleted })
      });
      if (res.ok) {
        // Optimistic update
        setPlans(plans.map(p => p.id === taskId ? { ...p, completed: !currentCompleted } : p));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setGeneratingAI(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isAI: true, topic })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI generation failed');
      
      setTopic('');
      fetchPlannerData(); // Reload both plans and deadlines
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleCreateManual = async (e) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualStart || !manualEnd) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: manualTitle,
          description: manualDesc,
          start_date: manualStart,
          end_date: manualEnd
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create task');

      setManualTitle('');
      setManualDesc('');
      setManualStart('');
      setManualEnd('');
      fetchPlannerData();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    }
  };

  const handleCreateDeadline = async (e) => {
    e.preventDefault();
    if (!deadlineTitle.trim() || !deadlineDue) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          isDeadline: true,
          title: deadlineTitle,
          due_date: deadlineDue
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add deadline');

      setDeadlineTitle('');
      setDeadlineDue('');
      fetchPlannerData();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-xs text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">Consistency Engine</span>
          <h1 className="text-3xl font-extrabold text-white mt-3 tracking-tight">Smart Learning Planner</h1>
          <p className="text-slate-400 text-sm mt-1">Stay organized, track deadlines, and schedule dynamic AI study curriculum on the fly.</p>
        </div>
        <Link 
          to="/calendar" 
          className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 hover:border-blue-500/40 text-sm font-semibold rounded-2xl hover:bg-white/10 text-white transition-all shadow-md shrink-0 cursor-pointer self-start"
        >
          <CalendarIcon className="w-4 h-4 text-blue-400" />
          Interactive Calendar
        </Link>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Hand: Task & AI Creator */}
        <div className="space-y-6 lg:col-span-1">
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/60 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-violet-500/10 rounded-full blur-xl pointer-events-none"></div>
            
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-400" />
              Scheduler Studio
            </h2>

            {/* Selector Tabs */}
            <div className="flex bg-white/5 p-1 rounded-xl mb-6">
              <button
                onClick={() => setCreatorTab('ai')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  creatorTab === 'ai' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                AI Planner
              </button>
              <button
                onClick={() => setCreatorTab('manual')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  creatorTab === 'manual' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Custom Task
              </button>
              <button
                onClick={() => setCreatorTab('deadline')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  creatorTab === 'deadline' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                Deadline
              </button>
            </div>

            {/* Form rendering based on Tab */}
            {creatorTab === 'ai' && (
              <form onSubmit={handleGenerateAI} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Study Target Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. NextJS Routing & SSR, AWS VPCs, etc."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={generatingAI}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-bold rounded-2xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                >
                  {generatingAI ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating 7-Day Curriculum...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Build AI Study Schedule
                    </>
                  )}
                </button>
                <span className="block text-[10px] text-slate-500 leading-normal text-center mt-2 px-1">
                  Gemini Flash automatically analyzes the topic and maps an exhaustive day-by-day learning structure right into your calendar.
                </span>
              </form>
            )}

            {creatorTab === 'manual' && (
              <form onSubmit={handleCreateManual} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Task Title</label>
                  <input
                    type="text"
                    value={manualTitle}
                    onChange={(e) => setManualTitle(e.target.value)}
                    placeholder="e.g. Code portfolio profile"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Description</label>
                  <textarea
                    value={manualDesc}
                    onChange={(e) => setManualDesc(e.target.value)}
                    placeholder="Key concepts or tasks to cover..."
                    rows={3}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 transition-colors resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Start Date</label>
                    <input
                      type="date"
                      value={manualStart}
                      onChange={(e) => setManualStart(e.target.value)}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">End Date</label>
                    <input
                      type="date"
                      value={manualEnd}
                      onChange={(e) => setManualEnd(e.target.value)}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-2xl transition-all cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  Add Custom Task
                </button>
              </form>
            )}

            {creatorTab === 'deadline' && (
              <form onSubmit={handleCreateDeadline} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Milestone / Goal</label>
                  <input
                    type="text"
                    value={deadlineTitle}
                    onChange={(e) => setDeadlineTitle(e.target.value)}
                    placeholder="e.g. AWS Exam Submission, Resume Review"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-1">Due Date & Time</label>
                  <input
                    type="datetime-local"
                    value={deadlineDue}
                    onChange={(e) => setDeadlineDue(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl transition-all cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  Add Study Goal / Milestone
                </button>
              </form>
            )}

          </div>
        </div>

        {/* Center: Interactive Study Plan Checklist */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Study Checklist block */}
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/40 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-bold text-white">Daily Study Plans</h2>
              </div>
              <span className="text-xs bg-white/5 text-slate-400 px-3 py-1 rounded-full font-semibold">
                {plans.filter(p => p.completed).length}/{plans.length} Done
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-xs text-slate-500 font-medium">Fetching active schedules...</p>
              </div>
            ) : plans.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl p-6">
                <CalendarRange className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                <h3 className="text-white font-bold text-sm">Your study planner is empty!</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  Use the **Scheduler Studio** on the left to enter any topic and generate an AI-powered 7-day curriculum immediately.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {plans.map((p) => (
                  <div 
                    key={p.id}
                    onClick={() => handleToggleComplete(p.id, p.completed)}
                    className={`flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer group ${
                      p.completed 
                        ? 'bg-emerald-500/5 border-emerald-500/20 opacity-60 hover:opacity-85' 
                        : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/[0.08]'
                    }`}
                  >
                    <button className="mt-0.5 text-slate-500 group-hover:text-blue-400 transition-colors shrink-0">
                      {p.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 group-hover:text-blue-400" />
                      )}
                    </button>
                    <div className="flex-grow space-y-1">
                      <span className={`block text-sm font-bold leading-snug transition-all ${
                        p.completed ? 'line-through text-slate-500' : 'text-white'
                      }`}>
                        {p.title}
                      </span>
                      {p.description && (
                        <p className={`text-xs leading-normal font-medium ${
                          p.completed ? 'text-slate-600 line-through' : 'text-slate-400'
                        }`}>
                          {p.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 pt-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {new Date(p.start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                        {p.start_date !== p.end_date && (
                          <>
                            <span>→</span>
                            <span>
                              {new Date(p.end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Goals and Deadlines block */}
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/40 backdrop-blur-xl">
            <div className="flex items-center gap-2 border-b border-white/5 pb-4 mb-4">
              <Clock className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">Milestones & Deadlines</h2>
            </div>

            {deadlines.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center italic">No upcoming deadlines.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {deadlines.map((d) => {
                  const isOverdue = new Date(d.due_date) < new Date();
                  return (
                    <div 
                      key={d.id}
                      className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-start gap-3"
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${
                        isOverdue ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <div className="space-y-1 flex-grow overflow-hidden">
                        <span className="block text-xs font-bold text-white truncate">{d.title}</span>
                        <span className={`block text-[10px] font-bold uppercase tracking-wider ${
                          isOverdue ? 'text-rose-400' : 'text-slate-400'
                        }`}>
                          {isOverdue ? 'Overdue: ' : 'Due: '}
                          {new Date(d.due_date).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default Planner;
