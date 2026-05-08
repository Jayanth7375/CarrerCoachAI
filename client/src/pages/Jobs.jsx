import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Briefcase, MapPin, Search, ExternalLink, Loader2 } from 'lucide-react';

const Jobs = () => {
  const { t } = useTranslation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleQuery, setRoleQuery] = useState('developer');

  const fetchJobs = async (query) => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/jobs?role=${encodeURIComponent(query)}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial jobs
  useEffect(() => {
    fetchJobs(roleQuery);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (roleQuery.trim()) {
      fetchJobs(roleQuery);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <Briefcase className="text-blue-400" /> {t('real_job_listings', 'Real Job Listings')}
        </h1>
        <p className="text-slate-400">{t('find_remote_roles_desc', 'Find active remote roles that match your skills.')}</p>
      </header>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-4 max-w-2xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            value={roleQuery}
            onChange={(e) => setRoleQuery(e.target.value)}
            placeholder={t('search_roles_placeholder', 'Search roles (e.g. Data Analyst, React Developer)...')}
            className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        <button 
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all shadow-lg flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('search', 'Search')}
        </button>
      </form>

      {/* Job Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-400" />
          <p>{t('fetching_remote_jobs', 'Fetching the latest remote jobs...')}</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-card text-center py-16 text-slate-400">
          <p>{t('no_jobs_found', 'No jobs found. Try a different keyword.')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job, idx) => (
            <div key={idx} className="glass-card flex flex-col group hover:border-blue-500/50 transition-colors">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{job.title}</h3>
                <p className="text-sm text-slate-300 mb-4">{job.company}</p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.type && (
                    <span className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-slate-300 flex items-center gap-1">
                      <Briefcase className="w-3 h-3" /> {job.type.replace('_', ' ')}
                    </span>
                  )}
                  {job.location && (
                    <span className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {job.location}
                    </span>
                  )}
                </div>
              </div>
              
              <a 
                href={job.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="mt-4 pt-4 border-t border-white/10 text-sm font-semibold text-blue-400 hover:text-blue-300 flex items-center justify-between cursor-pointer"
              >
                {t('apply_now', 'Apply Now')}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Jobs;
