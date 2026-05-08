import { useState, useEffect, useRef } from 'react';
import { 
  Play, Send, Code, Trophy, Sparkles, Loader2, AlertCircle, Clock,
  ArrowRight, ShieldCheck, Zap, Star, Terminal, RefreshCw, Award
} from 'lucide-react';

const Contest = () => {
  const [activeTab, setActiveTab] = useState('daily'); // 'daily' or 'weekly'
  const [challenge, setChallenge] = useState(null);
  const [weeklyChallenges, setWeeklyChallenges] = useState([]);
  const [activeWeeklyIndex, setActiveWeeklyIndex] = useState(0);

  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [lineCount, setLineCount] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // AI Response Evaluation result state
  const [evalResult, setEvalResult] = useState(null);

  // Contest Timer state
  const [timeLeft, setTimeLeft] = useState(14400); // 4 hours in seconds default

  const token = localStorage.getItem('token');
  const codeTextareaRef = useRef(null);

  // Load Daily Challenge
  const loadDailyChallenge = async () => {
    setLoading(true);
    setErrorMsg('');
    setEvalResult(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/challenges/daily`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load daily challenge');
      setChallenge(data);

      // Extract starter code
      const starterCodes = typeof data.starter_code === 'string' ? JSON.parse(data.starter_code) : data.starter_code;
      setCode(starterCodes[selectedLanguage] || '');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load Weekly Challenges
  const loadWeeklyChallenges = async () => {
    setLoading(true);
    setErrorMsg('');
    setEvalResult(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/challenges/weekly`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load weekly challenges');
      setWeeklyChallenges(data);
      if (data.length > 0) {
        const selectedChal = data[activeWeeklyIndex] || data[0];
        setChallenge(selectedChal);

        const starterCodes = typeof selectedChal.starter_code === 'string' ? JSON.parse(selectedChal.starter_code) : selectedChal.starter_code;
        setCode(starterCodes[selectedLanguage] || '');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'daily') {
      loadDailyChallenge();
    } else {
      loadWeeklyChallenges();
    }
  }, [activeTab, activeWeeklyIndex]);

  // Adjust code template when language changes
  useEffect(() => {
    if (challenge) {
      const starterCodes = typeof challenge.starter_code === 'string' ? JSON.parse(challenge.starter_code) : challenge.starter_code;
      setCode(starterCodes[selectedLanguage] || '');
    }
  }, [selectedLanguage]);

  // Counting Line Numbers
  useEffect(() => {
    const lines = code.split('\n').length;
    setLineCount(lines || 1);
  }, [code]);

  // Interactive Countdown Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 14400));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // Tab key interceptor so users can write clean aligned indentation structures
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.target;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const updatedCode = code.substring(0, start) + "  " + code.substring(end);
      setCode(updatedCode);

      // Reset selection positions
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  const handleSubmitCode = async () => {
    if (!code.trim() || !challenge) return;

    setSubmitting(true);
    setEvalResult(null);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/challenges/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          challengeId: challenge.id,
          code,
          language: selectedLanguage
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI Evaluation failed');
      
      setEvalResult(data);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (diff) => {
    if (diff === 'Easy') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    if (diff === 'Medium') return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
    return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-xs text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">Automated Judge</span>
          <h1 className="text-3xl font-extrabold text-white mt-3 tracking-tight">Coding Arena & Playgrounds</h1>
          <p className="text-slate-400 text-sm mt-1">Hone your logic with daily tasks or weekly grand tournaments. Backed by live Gemini AI evaluation.</p>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-[#0b0f19] p-1.5 border border-white/10 rounded-2xl shrink-0 self-start">
          <button
            onClick={() => { setActiveTab('daily'); setChallenge(null); }}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'daily' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            Daily Challenge
          </button>
          <button
            onClick={() => { setActiveTab('weekly'); setChallenge(null); }}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'weekly' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Weekly Tournament
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-300 text-xs">
          <AlertCircle className="w-4.5 h-4.5" />
          {errorMsg}
        </div>
      )}

      {/* Main Arena splits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Question Details (col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/60 backdrop-blur-xl relative overflow-hidden h-[620px] overflow-y-auto custom-scrollbar">
            
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full gap-2">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                <span className="text-xs text-slate-500 font-semibold">Generating challenge prompt...</span>
              </div>
            ) : challenge ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                
                {/* Timer and Meta metrics */}
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className={`text-xs font-bold px-3 py-1 border rounded-lg ${getDifficultyColor(challenge.difficulty)}`}>
                    {challenge.difficulty}
                  </span>
                  
                  <div className="flex items-center gap-2 text-rose-400 font-mono text-sm font-bold bg-rose-500/10 px-3.5 py-1.5 rounded-full border border-rose-500/15">
                    <Clock className="w-4 h-4 animate-pulse" />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                </div>

                {/* Question Info */}
                <div className="space-y-2">
                  <h2 className="text-xl font-extrabold text-white tracking-tight">{challenge.title}</h2>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">
                    Source: AI Career Coach Automated Judge System
                  </span>
                </div>

                {/* Description Body */}
                <p className="text-xs text-slate-300 leading-relaxed font-medium whitespace-pre-wrap">
                  {challenge.description}
                </p>

                {/* Example Test Cases */}
                <div className="space-y-3.5 border-t border-white/5 pt-4">
                  <h3 className="text-xs text-blue-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                    <Terminal className="w-4 h-4" />
                    Example Test Parameters
                  </h3>

                  <div className="space-y-3.5">
                    {(typeof challenge.test_cases === 'string' ? JSON.parse(challenge.test_cases) : challenge.test_cases)?.map((tc, index) => (
                      <div key={index} className="bg-white/5 p-3.5 rounded-2xl border border-white/5 space-y-1.5 font-mono text-[10px]">
                        <div>
                          <span className="text-slate-500 font-bold uppercase">Case {index + 1} Input:</span>
                          <span className="text-slate-300 block ml-2 truncate">
                            {typeof tc.input === 'object' ? JSON.stringify(tc.input) : String(tc.input)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 font-bold uppercase">Expected Output:</span>
                          <span className="text-emerald-400 block ml-2">
                            {typeof tc.expected === 'object' ? JSON.stringify(tc.expected) : String(tc.expected)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weekly Challenges Navigation Selector */}
                {activeTab === 'weekly' && weeklyChallenges.length > 1 && (
                  <div className="pt-4 border-t border-white/5">
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block mb-2">Weekly Contest Questions:</span>
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {weeklyChallenges.map((wc, idx) => (
                        <button
                          key={wc.id}
                          onClick={() => setActiveWeeklyIndex(idx)}
                          className={`px-3 py-1.5 text-[10px] font-bold rounded-lg border transition-all shrink-0 cursor-pointer ${
                            activeWeeklyIndex === idx 
                              ? 'bg-blue-600 border-blue-500 text-white' 
                              : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          Task {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <p className="text-xs text-slate-500 italic text-center py-20">No question selected.</p>
            )}

          </div>
        </div>

        {/* Right Column: Code Editor & Console Feedback (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Custom Monaco-like Code Playground */}
          <div className="glass border border-white/10 rounded-3xl bg-[#080b13] overflow-hidden flex flex-col h-[620px] relative">
            
            {/* Editor Header Bar */}
            <div className="px-5 py-3.5 bg-[#0b0f19] border-b border-white/15 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Code className="w-4 h-4 text-blue-400" />
                <span>workspace.code</span>
              </div>

              {/* Language Picker */}
              <div className="flex items-center gap-2.5">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="px-3 py-1.5 bg-[#080b13] border border-white/15 rounded-xl text-[10px] font-bold text-slate-300 outline-none focus:border-blue-500 cursor-pointer h-8"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python 3</option>
                  <option value="cpp">C++ 17</option>
                  <option value="java">Java SE 11</option>
                </select>

                <button
                  onClick={() => {
                    if (challenge) {
                      const starterCodes = typeof challenge.starter_code === 'string' ? JSON.parse(challenge.starter_code) : challenge.starter_code;
                      setCode(starterCodes[selectedLanguage] || '');
                    }
                  }}
                  className="p-1.5 bg-white/5 border border-white/10 hover:border-slate-500/40 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer h-8 w-8 flex items-center justify-center"
                  title="Reset Boilerplate"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Code Textarea & Gutter Block */}
            <div className="flex-grow flex overflow-hidden font-mono text-[11px] leading-relaxed relative">
              
              {/* Line Numbers Gutter */}
              <div className="w-10 bg-[#06080e] text-slate-700 text-right pr-2.5 select-none pt-4 flex flex-col shrink-0 font-semibold border-r border-white/5">
                {Array.from({ length: lineCount }).map((_, i) => (
                  <span key={i} className="block h-[18px]">{i + 1}</span>
                ))}
              </div>

              {/* Textarea Area */}
              <textarea
                ref={codeTextareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoFocus
                className="flex-grow bg-transparent text-slate-200 p-4 pt-4 outline-none resize-none font-mono text-[11px] leading-[18px] h-full overflow-y-auto custom-scrollbar whitespace-pre"
                style={{ tabSize: 2 }}
                placeholder="// Write your logic solution here..."
              />

              {/* Submit / Evaluating loading overlay */}
              {submitting && (
                <div className="absolute inset-0 bg-[#080b13]/85 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20 animate-in fade-in duration-300">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                    <Sparkles className="w-5 h-5 text-yellow-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-white font-bold text-sm">Gemini Evaluator checking code...</h3>
                    <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-normal">
                      Comparing structural paradigms, space/time complexities (O(N)), and compiling tests.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Editor Footer Action panel */}
            <div className="px-5 py-3.5 bg-[#0b0f19] border-t border-white/15 flex items-center justify-between shrink-0">
              <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider pl-1">
                Language: <span className="text-slate-400 font-semibold">{selectedLanguage}</span>
              </span>

              <button
                onClick={handleSubmitCode}
                disabled={submitting || !code.trim() || !challenge}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-55 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_15px_rgba(37,99,235,0.15)]"
              >
                <Send className="w-3.5 h-3.5" />
                Submit Code & Run Tests
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* AI Diagnostical Evaluation Results Banner Overlay (Full Width under editor) */}
      {evalResult && (
        <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/50 backdrop-blur-xl space-y-6 animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Diagnostic Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">AI Evaluation Diagnostics</h2>
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Calculated by Google Gemini Model Engine</p>
              </div>
            </div>

            {/* Score Ring Badge */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <span className="block text-2xl font-black text-white">{evalResult.score} / 100</span>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-widest">Correctness Grade</span>
              </div>
              
              <div className={`p-4 rounded-2xl flex items-center justify-center font-bold text-sm ${
                evalResult.score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                evalResult.score >= 50 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {evalResult.score >= 80 ? 'Elite' : evalResult.score >= 50 ? 'Passed' : 'Needs Work'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Feedback Review */}
            <div className="space-y-2 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Correctness & Complexity Analysis
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium whitespace-pre-wrap pl-1">
                {evalResult.feedback}
              </p>
            </div>

            {/* Suggestions */}
            <div className="space-y-2 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                Suggested Optimizations
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium whitespace-pre-wrap pl-1">
                {evalResult.improvements}
              </p>
            </div>

          </div>

          {/* Gamified Rewards Unlocked overlay */}
          {evalResult.xpEarned > 0 && (
            <div className="p-4 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-yellow-500/15 text-yellow-400 rounded-xl">
                  <Award className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <span className="block text-xs font-black text-white">Gamification Rewards Awarded!</span>
                  <span className="block text-[11px] text-slate-400">Your cumulative profile XP and badges have updated. Check the Leaderboards!</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="bg-yellow-500/10 px-4 py-2 rounded-xl text-center border border-yellow-500/20">
                  <span className="block text-xs font-black text-yellow-400">+{evalResult.xpEarned} XP</span>
                  <span className="block text-[9px] text-slate-500">Points Added</span>
                </div>
                <div className="bg-white/5 px-4 py-2 rounded-xl text-center border border-white/10">
                  <span className="block text-xs font-black text-white">Lvl {evalResult.newLevel}</span>
                  <span className="block text-[9px] text-slate-500">Current Level</span>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default Contest;
