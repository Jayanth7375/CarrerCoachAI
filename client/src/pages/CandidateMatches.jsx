import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, AlertCircle, CheckCircle, HelpCircle, Loader2, Award, Mail, ChevronDown, ChevronUp, User } from 'lucide-react';

const CandidateMatches = () => {
  const { jobId } = useParams();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/jobs/matches?jobId=${jobId}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to load matching candidates');
        }

        const data = await res.json();
        setMatches(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [jobId]);

  const toggleExpand = (index) => {
    if (expandedIndex === index) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(index);
    }
  };

  // Helper to color-code match score rings
  const getScoreColorClass = (score) => {
    if (score >= 85) return 'text-emerald-400 stroke-emerald-400';
    if (score >= 70) return 'text-yellow-400 stroke-yellow-400';
    return 'text-rose-400 stroke-rose-400';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header breadcrumb */}
      <Link 
        to="/company/dashboard" 
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2 tracking-tight">
          <Sparkles className="text-blue-400 w-8 h-8" /> AI Candidate Match Results
        </h1>
        <p className="text-slate-400 mt-1">Candidates ranked dynamically by parsing resume skills, certificates, and learning activity against job requirements.</p>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <Loader2 className="w-12 h-12 animate-spin mb-4 text-blue-400" />
          <p className="text-base font-medium">Running compatibility formulas and loading matches...</p>
        </div>
      ) : error ? (
        <div className="glass-card text-center py-16 text-slate-400">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <p className="text-white font-bold text-lg mb-2">Error Sourcing Matches</p>
          <p className="text-sm text-slate-400 max-w-md mx-auto">{error}</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="glass-card text-center py-20 text-slate-400 border border-dashed border-white/10 rounded-2xl">
          <User className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <p className="text-white font-bold text-lg mb-1">No candidates in the database</p>
          <p className="text-sm text-slate-400">Once active students register and update their profiles, matching lists will automatically appear.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((candidate, idx) => {
            const scoreColor = getScoreColorClass(candidate.match_score);
            const feedback = candidate.ai_feedback || {};
            const isExpanded = expandedIndex === idx;

            return (
              <div 
                key={candidate.user_id} 
                className="glass-card transition-all duration-300 border border-white/5 hover:border-white/10 p-5 md:p-6"
              >
                <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
                  {/* Candidate Details & Rank Card */}
                  <div className="flex items-center gap-5 flex-1 w-full">
                    {/* Rank Badge */}
                    <div className="hidden sm:flex items-center justify-center w-10 h-10 bg-blue-500/10 border border-blue-500/20 rounded-xl shrink-0">
                      <span className="font-extrabold text-blue-400">#{idx + 1}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-xl font-bold text-white truncate">{candidate.name}</h3>
                        <span className="px-2.5 py-0.5 bg-blue-600/10 text-blue-400 border border-blue-500/10 rounded-full text-[11px] font-bold">
                          {candidate.completed_tasks} planner tasks completed
                        </span>
                      </div>
                      
                      <p className="text-sm text-slate-400 mt-1 flex items-center gap-1.5">
                        <Mail className="w-4 h-4 text-slate-500" /> {candidate.email}
                      </p>

                      {/* Display primary skills */}
                      {candidate.skills && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {candidate.skills.split(',').slice(0, 5).map((skill, sIdx) => (
                            <span key={sIdx} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-xs text-slate-300">
                              {skill.trim()}
                            </span>
                          ))}
                          {candidate.skills.split(',').length > 5 && (
                            <span className="text-xs text-slate-500 flex items-center px-1">
                              +{candidate.skills.split(',').length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Circular Compatibility Gauge */}
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="relative w-16 h-16">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        {/* Background Ring */}
                        <path
                          className="text-white/5 stroke-current"
                          strokeWidth="3"
                          fill="none"
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        {/* Interactive matching ring */}
                        <path
                          className={`stroke-current transition-all duration-1000 ease-out`}
                          strokeWidth="3.5"
                          strokeDasharray={`${candidate.match_score}, 100`}
                          strokeLinecap="round"
                          fill="none"
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      {/* Percent Score text */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-base font-extrabold ${scoreColor.split(' ')[0]}`}>
                          {candidate.match_score}%
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleExpand(idx)}
                      className="p-2 hover:bg-white/5 text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-white/5 space-y-5 animate-in fade-in slide-in-from-top-2 duration-300">
                    {/* Matching Skills vs Missing Skills */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Match tags */}
                      <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
                          <CheckCircle className="w-4 h-4" /> Matching Job Skills
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {feedback.matching_skills && feedback.matching_skills.length > 0 ? (
                            feedback.matching_skills.map((skill, sIdx) => (
                              <span key={sIdx} className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-md text-xs font-bold">
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500">None mapped</span>
                          )}
                        </div>
                      </div>

                      {/* Missing tags */}
                      <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">
                          <AlertCircle className="w-4 h-4" /> Missing Key Skills
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {feedback.missing_skills && feedback.missing_skills.length > 0 ? (
                            feedback.missing_skills.map((skill, sIdx) => (
                              <span key={sIdx} className="px-2.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-md text-xs font-bold">
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> Core requirements satisfied!
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Verified certifications summary */}
                    {candidate.certificates && (
                      <div className="p-4 bg-white/5 border border-white/5 rounded-xl">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                          <Award className="w-4 h-4 text-blue-400" /> Sourced Certifications & Verified Credentials
                        </span>
                        <p className="text-sm text-slate-300 leading-relaxed">{candidate.certificates}</p>
                      </div>
                    )}

                    {/* Gemini Review Assessment */}
                    <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">
                        <Sparkles className="w-4 h-4" /> AI Hiring Assessment (Gemini Matcher)
                      </span>
                      <p className="text-sm text-slate-300 leading-relaxed italic">
                        "{feedback.hiring_recommendation || 'Evaluated profile indicates strong technical capabilities. Suggest direct technical assessment.'}"
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CandidateMatches;
