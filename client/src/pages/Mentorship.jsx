import { useState, useEffect } from 'react';
import { Shield, Send, Users, UserCheck, MessageSquare, Award, RefreshCw, Loader2 } from 'lucide-react';

const Mentorship = () => {
  const [role, setRole] = useState('student');
  const [students, setStudents] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStudent, setActiveStudent] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);

  const fetchProfileAndData = async () => {
    setLoading(true);
    try {
      const resMe = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/me`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const dataMe = await resMe.json();
      setRole(dataMe.role || 'student');

      if (dataMe.role === 'mentor') {
        const resSt = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/mentorship/students`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const dataSt = await resSt.json();
        setStudents(dataSt);
      } else {
        const resMsg = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/mentorship/messages`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const dataMsg = await resMsg.json();
        setMessages(dataMsg);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndData();
  }, [role]);

  const toggleRole = async () => {
    const nextRole = role === 'student' ? 'mentor' : 'student';
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/mentorship/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        setRole(nextRole);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendFeedback = async (e) => {
    e.preventDefault();
    if (!activeStudent || !feedback.trim()) return;

    setSending(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/mentorship/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ studentId: activeStudent.id, message: feedback.trim() })
      });
      if (res.ok) {
        setFeedback('');
        alert("Feedback sent successfully to " + activeStudent.name);
        
        // Refresh local student last messages
        const updated = students.map(st => {
          if (st.id === activeStudent.id) {
            return { ...st, last_message: feedback.trim() };
          }
          return st;
        });
        setStudents(updated);
        setActiveStudent(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <Users className="text-emerald-400" /> Mentorship & Review Board
          </h1>
          <p className="text-slate-400">Bridge the gap between expert guides and students seeking technical development.</p>
        </div>
      </header>

      {role === 'mentor' ? (
        // MENTOR DASHBOARD
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Student Leaderboard */}
          <div className="glass-card lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
              <UserCheck className="text-emerald-400" /> Enrolled Students
            </h2>
            <div className="space-y-3">
              {students.length === 0 ? (
                <p className="text-slate-400 text-sm">No students currently registered on the database.</p>
              ) : (
                students.map((student) => (
                  <div
                    key={student.id}
                    onClick={() => setActiveStudent(student)}
                    className={`p-4 bg-black/20 hover:bg-black/40 border rounded-2xl cursor-pointer transition-all flex items-center justify-between group ${
                      activeStudent?.id === student.id ? 'border-emerald-500/55 bg-emerald-500/5' : 'border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="space-y-1">
                      <h3 className="font-bold text-white group-hover:text-emerald-400 transition-colors">{student.name}</h3>
                      <p className="text-xs text-slate-400">{student.email}</p>
                      {student.last_message && (
                        <p className="text-xs text-emerald-400/80 italic mt-2 truncate max-w-sm">Last Review: "{student.last_message}"</p>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block font-medium">LEVEL</span>
                        <span className="text-lg font-extrabold text-white">{student.level}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block font-medium">XP</span>
                        <span className="text-emerald-400 font-bold">{student.xp}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Feedback Composer panel */}
          <div className="lg:col-span-1">
            {activeStudent ? (
              <div className="glass-card border-emerald-500/20 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">Active Review</span>
                  <h3 className="text-lg font-bold text-white">Reviewing {activeStudent.name}</h3>
                </div>

                <form onSubmit={handleSendFeedback} className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Technical Guidance & Milestones</label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Add technical recommendations, specify learning adjustments, or highlight profile improvements..."
                      rows={6}
                      className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending || !feedback.trim()}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all font-medium flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg"
                  >
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send Feedback
                  </button>
                </form>
              </div>
            ) : (
              <div className="glass-card text-center py-16 text-slate-400">
                <p>Select a student from the ledger to draft professional reviews and guidance notes.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        // STUDENT DASHBOARD
        <div className="glass-card max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-4 mb-6">
            <MessageSquare className="text-emerald-400" /> Guidance Review Ledger
          </h2>

          {messages.length === 0 ? (
            <div className="text-center py-16 text-slate-400 space-y-2">
              <Award className="w-12 h-12 mx-auto text-emerald-400/40" />
              <p className="font-semibold">No active mentor reviews found.</p>
              <p className="text-xs max-w-md mx-auto">Toggle into the 'Mentor' role above to simulate creating professional guidance boards!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((msg, idx) => (
                <div key={idx} className="p-5 bg-black/20 border border-white/5 rounded-2xl relative overflow-hidden group hover:border-emerald-500/20 transition-all">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-sm font-bold text-slate-200">Coach / Mentor: {msg.mentor_name}</span>
                    <span className="text-xs text-slate-500">{new Date(msg.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Mentorship;
