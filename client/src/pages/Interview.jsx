import { useState, useEffect } from 'react';
import { HelpCircle, Clock, Send, Award, Sparkles, AlertCircle, Loader2 } from 'lucide-react';

const Interview = () => {
  const [role, setRole] = useState('React Developer');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  
  // Timer States
  const [timeRemaining, setTimeRemaining] = useState(120); // 2 minutes
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    let interval = null;
    if (timerActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      setTimerActive(false);
      handleSubmitAnswer(); // Auto-submit when timer hits zero
    }
    return () => clearInterval(interval);
  }, [timerActive, timeRemaining]);

  const handleStartInterview = async () => {
    setLoading(true);
    setFeedback(null);
    setAnswer('');
    setTimeRemaining(120);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/interview/question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      setQuestion(data.question);
      setTimerActive(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() && timeRemaining > 0) return;
    setTimerActive(false);
    setEvaluating(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/interview/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ question, answer })
      });
      const data = await res.json();
      setFeedback(data);

      // Add XP based on score! (Score * 10 XP, e.g. 8/10 = 80 XP)
      const earnedXp = (data.score || 5) * 10;
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward/addXP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ points: earnedXp })
      });
      
      // Dispatch custom event to notify Navbar of XP update
      window.dispatchEvent(new Event('xpUpdated'));

    } catch (err) {
      console.error(err);
    } finally {
      setEvaluating(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <HelpCircle className="text-blue-400" /> AI Mock Interview Simulator
        </h1>
        <p className="text-slate-400">Put your skills to the test with real timed tech interview questions.</p>
      </header>

      {/* Configuration Box */}
      {!question && (
        <div className="glass-card">
          <h2 className="text-xl font-bold text-white mb-4">Start New Session</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">Target Career / Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. React Developer, Data Analyst..."
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <button
              onClick={handleStartInterview}
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Generate Question'}
            </button>
          </div>
        </div>
      )}

      {/* Simulator Interface */}
      {question && (
        <div className="space-y-6">
          <div className="glass-card relative border-blue-500/30">
            {/* Timer Badge */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-slate-900/80 border border-white/10 px-3 py-1.5 rounded-full">
              <Clock className={`w-4 h-4 ${timeRemaining < 30 ? 'text-rose-500 animate-pulse' : 'text-blue-400'}`} />
              <span className={`text-sm font-bold ${timeRemaining < 30 ? 'text-rose-400' : 'text-slate-200'}`}>
                {formatTime(timeRemaining)}
              </span>
            </div>

            <h3 className="text-emerald-400 font-bold uppercase text-xs tracking-wider mb-2">Technical Interview Question</h3>
            <p className="text-lg text-white font-medium leading-relaxed pr-24 mb-6">{question}</p>

            {/* Answer Input */}
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={evaluating || !timerActive}
              placeholder="Structure your answer clearly, explaining foundational terms, architecture, and coding logic..."
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-48 resize-none transition-all outline-none mb-4"
            />

            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                Answers are auto-evaluated by Gemini when the timer ends.
              </p>
              <button
                onClick={handleSubmitAnswer}
                disabled={evaluating || !answer.trim() || !timerActive}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {evaluating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                Submit Response
              </button>
            </div>
          </div>

          {/* Feedback Display */}
          {feedback && (
            <div className="glass-card border-emerald-500/20 space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Award className="text-emerald-400 w-6 h-6" />
                  <h3 className="text-xl font-bold text-white">Evaluation Results</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 uppercase tracking-widest block">AI Score</span>
                  <span className="text-3xl font-extrabold text-emerald-400">{feedback.score}<span className="text-sm text-slate-500">/10</span></span>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                <p className="text-sm text-slate-300 italic">{feedback.feedback}</p>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-emerald-400 font-bold mb-3 uppercase text-xs tracking-wider">Strengths</h4>
                  <ul className="space-y-2">
                    {feedback.strengths?.map((s, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-slate-300">
                        <span className="text-emerald-400">✓</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-rose-400 font-bold mb-3 uppercase text-xs tracking-wider">Areas for Improvement</h4>
                  <ul className="space-y-2">
                    {feedback.weaknesses?.map((w, idx) => (
                      <li key={idx} className="flex gap-2 text-sm text-slate-300">
                        <span className="text-rose-400">✗</span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Tips */}
              <div>
                <h4 className="text-blue-400 font-bold mb-3 uppercase text-xs tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Recommended Tips
                </h4>
                <ul className="space-y-2">
                  {feedback.tips?.map((t, idx) => (
                    <li key={idx} className="text-sm text-slate-300 bg-white/5 px-4 py-2.5 rounded-lg border border-white/5">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Next Question Link */}
              <div className="pt-4 border-t border-white/10 flex justify-end">
                <button
                  onClick={handleStartInterview}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-xl font-medium transition-all shadow-lg"
                >
                  Next Interview Question
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Interview;
