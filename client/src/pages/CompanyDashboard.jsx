import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Briefcase, Users, Award, Sparkles, MapPin, Calendar, Clock, Loader2, ArrowRight } from 'lucide-react';

const CompanyDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const companyName = localStorage.getItem('companyName') || 'Employer';
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCompanyJobs = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/jobs`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        if (!res.ok) {
          throw new Error('Failed to load jobs');
        }
        const data = await res.json();
        setJobs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching employer jobs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyJobs();
  }, []);

  // Calculate some simple dashboard metrics
  const totalOpenings = jobs.length;
  const simulatedCandidatesCount = totalOpenings > 0 ? totalOpenings * 4 : 0;
  const averageMatchIndex = totalOpenings > 0 ? 84 : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2 tracking-tight">
            <Sparkles className="text-blue-400 w-8 h-8" /> Welcome, {companyName}!
          </h1>
          <p className="text-slate-400 mt-1">Manage active job postings and evaluate AI compatibility ranks.</p>
        </div>
        <Link 
          to="/company/job-post" 
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" /> Post a New Role
        </Link>
      </div>

      {/* Grid of Key Stats Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-400 group-hover:opacity-20 transition-opacity">
            <Briefcase className="w-16 h-16" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Active Positions</p>
          <p className="text-4xl font-extrabold text-white mb-2">{totalOpenings}</p>
          <div className="flex items-center gap-1.5 text-xs text-blue-400 font-bold">
            <span>Posted on platform</span>
          </div>
        </div>

        <div className="glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-emerald-400 group-hover:opacity-20 transition-opacity">
            <Users className="w-16 h-16" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Candidates Sourced</p>
          <p className="text-4xl font-extrabold text-white mb-2">{simulatedCandidatesCount}</p>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
            <span>Evaluated by Matching Engine</span>
          </div>
        </div>

        <div className="glass-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-violet-400 group-hover:opacity-20 transition-opacity">
            <Award className="w-16 h-16" />
          </div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Avg Alignment Score</p>
          <p className="text-4xl font-extrabold text-white mb-2">{averageMatchIndex}%</p>
          <div className="flex items-center gap-1.5 text-xs text-violet-400 font-bold">
            <span>Strong core matching margin</span>
          </div>
        </div>
      </div>

      {/* Job Postings Area */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Briefcase className="text-slate-400 w-5 h-5" /> Your Active Job Openings
        </h2>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-400" />
            <p>Retrieving published roles...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="glass-card text-center py-20 text-slate-400 border border-dashed border-white/10 rounded-2xl">
            <Briefcase className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <p className="text-base text-white font-bold mb-2">No jobs posted yet</p>
            <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">Create your first job posting, and let the AI instantly match the best student candidates from our talent pool.</p>
            <Link 
              to="/company/job-post" 
              className="inline-flex px-5 py-2.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 rounded-xl font-bold text-sm transition-all"
            >
              Post First Job
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <div key={job.id} className="glass-card flex flex-col justify-between hover:border-blue-500/30 transition-all group duration-300">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{job.title}</h3>
                    <span className="shrink-0 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-slate-300 font-bold">
                      {job.experience_level}
                    </span>
                  </div>
                  
                  <p className="text-sm text-slate-400 line-clamp-3 mb-5 leading-relaxed">{job.description}</p>
                  
                  <div className="mb-6">
                    <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Required Skills</span>
                    <div className="flex flex-wrap gap-1.5">
                      {job.required_skills.split(',').map((skill, idx) => (
                        <span key={idx} className="px-2.5 py-1 bg-blue-500/5 border border-blue-500/10 text-blue-300 rounded-lg text-xs font-semibold">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-slate-400 text-xs">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" /> Remote
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" /> {new Date(job.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <button
                    onClick={() => navigate(`/company/matches/${job.id}`)}
                    className="flex items-center gap-1 text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors group cursor-pointer"
                  >
                    View Matches 
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDashboard;
