import { useState } from 'react';
import { Code, GitBranch, Star, Terminal, RefreshCw, Loader2, Award } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const GithubAnalyzer = () => {
  const [username, setUsername] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    setAnalysis(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/github?username=${encodeURIComponent(username.trim())}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze profile");
      setAnalysis(data);

      // Add XP for running a GitHub Audit! (+30 XP)
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward/addXP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ points: 30 })
      });
      window.dispatchEvent(new Event('xpUpdated'));

    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <Code className="text-blue-400" /> AI GitHub Profile Audit
        </h1>
        <p className="text-slate-400">Scan your public repositories to review your tech stack and code presentation.</p>
      </header>

      {/* Input Section */}
      <div className="glass-card">
        <form onSubmit={handleAnalyze} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm text-slate-400 mb-2">GitHub Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. torvalds, octocat..."
              className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !username.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-all shadow-lg flex items-center gap-2 disabled:opacity-50 h-12"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Audit Profile'}
          </button>
        </form>
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-8 animate-fade-in">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                <GitBranch className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">Public Repos</span>
                <span className="text-2xl font-bold text-white">{analysis.repoCount}</span>
              </div>
            </div>

            <div className="glass-card flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">Total Stars</span>
                <span className="text-2xl font-bold text-white">{analysis.totalStars}</span>
              </div>
            </div>

            <div className="glass-card flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                <Terminal className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 uppercase tracking-widest block font-medium">Primary Languages</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {analysis.languages.slice(0, 3).map((l, i) => (
                    <span key={i} className="text-xs bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded">
                      {l}
                    </span>
                  ))}
                  {analysis.languages.length > 3 && (
                    <span className="text-[10px] text-slate-400">+{analysis.languages.length - 3} more</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top Repos List */}
            <div className="glass-card lg:col-span-1 h-fit">
              <h2 className="text-lg font-bold text-white mb-4">Sample Repositories</h2>
              <div className="space-y-3">
                {analysis.topRepos?.map((repo, idx) => (
                  <a
                    key={idx}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 bg-black/20 hover:bg-black/30 border border-white/5 rounded-xl hover:border-blue-500/20 transition-all group"
                  >
                    <h3 className="font-bold text-sm text-slate-200 group-hover:text-blue-400 transition-colors mb-1 truncate">{repo.name}</h3>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{repo.language || 'Documentation'}</span>
                      <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-400" /> {repo.stars}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* AI Review & Suggestions */}
            <div className="glass-card lg:col-span-2">
              <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                <Award className="text-emerald-400 w-5 h-5" />
                <h2 className="text-xl font-bold text-white">AI Technical Review</h2>
              </div>
              
              <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/50">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {analysis.suggestions}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GithubAnalyzer;
