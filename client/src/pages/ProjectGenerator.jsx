import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Code, Folder, File, ChevronRight, Loader2, Sparkles, CheckSquare, Download, Copy } from 'lucide-react';

const ProjectGenerator = () => {
  const { t } = useTranslation();
  const [stack, setStack] = useState('MERN Stack (MongoDB, Express, React, Node)');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setProject(null);
    setSelectedFile(null);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/futuristic/project-generator`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ stack, difficulty, userSkills: skills })
      });
      const data = await res.json();
      if (res.ok) {
        setProject(data.projectData);
        if (data.projectData.boilerplate_files?.length > 0) {
          setSelectedFile(data.projectData.boilerplate_files[0]);
        }
      } else {
        alert(data.error || "Failed to generate project boilerplate.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
          <Code className="text-blue-400 w-9 h-9" />
          {t('ai_project_generator', 'AI Project Portfolio Generator')}
        </h1>
        <p className="text-slate-400 text-lg">
          {t('project_generator_desc', 'Generate custom, production-ready portfolio projects, folder trees, and working boilerplate code.')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form Panel */}
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-card space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="text-blue-400" />
              {t('design_portfolio_project', 'Design Your Project')}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-1">
                  {t('technology_stack', 'Technology Stack')}
                </label>
                <select
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="MERN Stack (MongoDB, Express, React, Node)">MERN Stack</option>
                  <option value="Next.js with Tailwind and Prisma DB">Next.js & Prisma</option>
                  <option value="Python Django with PostgreSQL">Django & Postgres</option>
                  <option value="FastAPI Backend with Vue.js">FastAPI & Vue</option>
                  <option value="Spring Boot with React Microservices">Spring Boot & React</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-1">
                  {t('complexity_level', 'Complexity Level')}
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced Production-Ready">Advanced Production-Ready</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-1">
                  {t('custom_focus_skills', 'Custom Skills Focus (Optional)')}
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. Redux Toolkit, WebSockets, Redis..."
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Code className="w-5 h-5" />}
                {t('generate_project_spec', 'Generate Project Config')}
              </button>
            </div>
          </form>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-2">
          {!project && !loading && (
            <div className="glass-card h-80 flex flex-col items-center justify-center text-center text-slate-400">
              <Folder className="w-16 h-16 mb-4 opacity-20 text-blue-400 animate-pulse" />
              <p>{t('project_gen_placeholder', 'Select options and click Generate to run Gemini Portfolio Project Compiler.')}</p>
            </div>
          )}

          {loading && (
            <div className="glass-card h-80 flex flex-col items-center justify-center text-center text-blue-400">
              <Loader2 className="w-12 h-12 animate-spin mb-4" />
              <p className="animate-pulse text-lg">{t('writing_project_architecture', 'Compiling structures, directory trees, and setup scripts...')}</p>
            </div>
          )}

          {project && (
            <div className="space-y-6 animate-fade-in">
              {/* Project Title Summary */}
              <div className="glass-card bg-gradient-to-r from-white/5 to-transparent border-l-4 border-l-blue-500">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-2xl font-extrabold text-white">{project.project_name}</h2>
                  <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold border border-blue-500/30 uppercase tracking-wider">
                    {project.difficulty}
                  </span>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-3">{project.description}</p>
                <div className="text-xs text-slate-400">
                  <span className="font-bold uppercase text-blue-400">Architecture:</span> {project.architecture_type}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Structural Directory tree folder */}
                <div className="glass-card flex flex-col h-96">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Folder className="w-4 h-4 text-blue-400" />
                    GitHub-Ready File Directory Tree
                  </h3>
                  <pre className="flex-1 bg-black/40 border border-white/5 p-4 rounded-xl text-xs text-slate-300 font-mono overflow-auto leading-relaxed">
                    {project.file_tree}
                  </pre>
                </div>

                {/* Features Checklist */}
                <div className="glass-card flex flex-col h-96">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    Feature Requirements Spec
                  </h3>
                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {project.features?.map((feat, idx) => (
                      <div key={idx} className="flex gap-2.5 text-xs text-slate-300 bg-black/20 p-3 rounded-lg border border-white/5">
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Boilerplate Code Viewer tab */}
              {project.boilerplate_files && project.boilerplate_files.length > 0 && (
                <div className="glass-card space-y-4">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Code className="w-4 h-4 text-violet-400" />
                    Interactive Boilerplate Code Files
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {project.boilerplate_files.map((file, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedFile(file)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                          selectedFile?.filepath === file.filepath
                            ? 'bg-violet-600/20 text-violet-300 border-violet-500/50 shadow-md'
                            : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <File className="w-3.5 h-3.5" />
                        {file.filepath}
                      </button>
                    ))}
                  </div>

                  {selectedFile && (
                    <div className="relative rounded-xl border border-white/5 overflow-hidden bg-black/40">
                      <div className="flex justify-between items-center bg-white/5 px-4 py-2 text-xs border-b border-white/5">
                        <span className="text-slate-300 font-mono font-semibold">{selectedFile.filepath}</span>
                        <button
                          onClick={() => copyToClipboard(selectedFile.code_content)}
                          className="text-slate-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer font-semibold"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copied ? 'Copied!' : 'Copy Code'}
                        </button>
                      </div>
                      <pre className="p-4 text-xs font-mono text-slate-200 overflow-auto max-h-80 leading-relaxed text-left whitespace-pre">
                        {selectedFile.code_content}
                      </pre>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectGenerator;
