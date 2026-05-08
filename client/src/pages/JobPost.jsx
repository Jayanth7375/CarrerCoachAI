import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Briefcase, FileText, Code, GraduationCap, Plus, Loader2, Sparkles } from 'lucide-react';

const JobPost = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Entry-Level');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handlePostJob = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!title.trim() || !description.trim() || !requiredSkills.trim()) {
      setError('All fields are required.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/jobs/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          required_skills: requiredSkills.trim(),
          experience_level: experienceLevel
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to publish job opening');
      }

      setSuccess('Job opening published successfully!');
      setTimeout(() => {
        navigate('/company/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Live skills badge formatting
  const formattedSkills = requiredSkills
    ? requiredSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
    : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Back button */}
      <Link 
        to="/company/dashboard" 
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="glass-card">
        <header className="mb-8 pb-6 border-b border-white/5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Briefcase className="text-blue-400" /> Create a New Job Post
            </h1>
            <p className="text-slate-400 mt-1">Sourcing candidates from our matched talent ecosystem.</p>
          </div>
          <Sparkles className="text-violet-400 w-6 h-6 animate-pulse" />
        </header>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm mb-6 text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm mb-6 text-center">
            {success}
          </div>
        )}

        <form onSubmit={handlePostJob} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Title */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5 ml-1">
                <Briefcase className="w-4 h-4 text-slate-500" /> Job Title
              </label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all text-white placeholder:text-slate-500"
                placeholder="e.g. Frontend Engineer (React)"
              />
            </div>

            {/* Experience Level */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5 ml-1">
                <GraduationCap className="w-4 h-4 text-slate-500" /> Experience Level
              </label>
              <select 
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-4 py-3 bg-[#0f172a] border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all text-white cursor-pointer"
              >
                <option value="Internship">Internship / Co-op</option>
                <option value="Entry-Level">Entry-Level (0-2 years)</option>
                <option value="Mid-Level">Mid-Level (2-5 years)</option>
                <option value="Senior">Senior (5+ years)</option>
              </select>
            </div>
          </div>

          {/* Job Description */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5 ml-1">
              <FileText className="w-4 h-4 text-slate-500" /> Job Description
            </label>
            <textarea 
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all text-white placeholder:text-slate-500 resize-none leading-relaxed"
              placeholder="Detail core responsibilities, day-to-day operations, project descriptions, and stack requirements..."
            />
          </div>

          {/* Required Skills (Comma-Separated Input) */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 flex items-center gap-1.5 ml-1">
              <Code className="w-4 h-4 text-slate-500" /> Core Skills Required (comma separated)
            </label>
            <input 
              type="text" 
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              required
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all text-white placeholder:text-slate-500"
              placeholder="e.g. React, Node.js, PostgreSQL, Docker, Git"
            />
            <span className="block text-xs text-slate-500 ml-1">Separate skills using commas to enable accurate matching parameters.</span>
          </div>

          {/* Live Skills Badges Preview */}
          {formattedSkills.length > 0 && (
            <div className="p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Skills Badge Previews</span>
              <div className="flex flex-wrap gap-2">
                {formattedSkills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-300 rounded-lg text-xs font-bold">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 flex justify-end">
            <button 
              type="submit" 
              disabled={loading}
              className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition-all shadow-xl shadow-blue-500/20 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Plus className="w-5 h-5" /> Publish Job Posting
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobPost;
