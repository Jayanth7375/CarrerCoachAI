import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, GraduationCap, FileText, Target, Loader2, ArrowRight, Download, ExternalLink } from 'lucide-react';
import { TimelineComponent } from '@/components/ui/timeline-component';

const Dashboard = () => {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [skills, setSkills] = useState('');
  const [interests, setInterests] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [activeTab, setActiveTab] = useState('recommend'); // recommend, roadmap, resume
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const contentRef = useRef(null);

  const fetchRecommendedCourses = async (missingSkills) => {
    try {
      setCoursesLoading(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/courses/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ missingSkills })
      });
      const data = await res.json();
      if (res.ok) {
        setRecommendedCourses(data);
      }
    } catch (err) {
      console.error("Failed to fetch recommended courses inside dashboard:", err);
    } finally {
      setCoursesLoading(false);
    }
  };

  const handleStartCourse = async (course) => {
    window.open(course.link, '_blank', 'noopener,noreferrer');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward/addXP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ xp: 15, reason: `Resume Gap: Started learning ${course.title}` })
      });
      if (res.ok) {
        window.dispatchEvent(new Event('xpUpdated'));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('roadmap-timeline-container').innerHTML;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = `
      <html>
        <head>
          <title>Learning Roadmap</title>
          <style>
            body { font-family: sans-serif; background: #0f172a; color: white; padding: 40px; }
            #roadmap-timeline { max-width: 800px; margin: 0 auto; }
            .text-white { color: white !important; }
            .text-slate-300 { color: #cbd5e1 !important; }
            .text-blue-400 { color: #60a5fa !important; }
            .bg-white\\/5 { background-color: rgba(255,255,255,0.05) !important; }
            .border-white\\/10 { border-color: rgba(255,255,255,0.1) !important; }
            .rounded-2xl { border-radius: 1rem !important; }
            .p-6 { padding: 1.5rem !important; }
            .mt-4 { margin-top: 1rem !important; }
            .mb-2 { margin-bottom: 0.5rem !important; }
            .relative { position: relative !important; }
            .flex { display: flex !important; }
            .gap-6 { gap: 1.5rem !important; }
            .items-start { align-items: flex-start !important; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `;
    window.print();
    window.location.reload();
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  useEffect(() => {
    // Fetch user profile on mount
    const fetchUser = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/me`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error('Failed to fetch user', err);
      }
    };
    fetchUser();
  }, []);

  const handleRecommend = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/recommend`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ skills, interests })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch recommendations');
      }
      setRecommendations(data.recommendations);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async (careerName, customSkills = skills) => {
    setLoading(true);
    setActiveTab('roadmap');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/roadmap`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ targetCareer: careerName, currentSkills: customSkills })
      });
      const data = await res.json();
      setRoadmap(data.roadmap);

      // Award +50 XP for generating a learning roadmap!
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward/addXP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ points: 50 })
      });
      window.dispatchEvent(new Event('xpUpdated'));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
          {t('welcome_back', 'Welcome back,')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-300 via-orange-500 to-orange-600">{user?.name || 'Explorer'}</span>
        </h1>
        <p className="text-slate-400 text-lg">{t('map_career_ai', "Let's map out your next career move using AI.")}</p>
      </header>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-4">
        {[
          { id: 'recommend', icon: Sparkles, label: t('career_ai', 'Career AI') },
          { id: 'roadmap', icon: Target, label: t('learning_roadmap', 'Learning Roadmap') },
          { id: 'resume', icon: FileText, label: t('resume_analyzer', 'Resume Analyzer') }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-medium ${
              activeTab === tab.id 
                ? 'bg-white/10 text-white shadow-lg border border-white/10' 
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Input Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <GraduationCap className="text-orange-400" />
              {t('your_profile', 'Your Profile')}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">{t('current_skills', 'Current Skills')}</label>
                <textarea 
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-orange-500/50 focus:border-transparent outline-none h-24 resize-none transition-all"
                  placeholder="e.g. JavaScript, React, Customer Service, Sales..."
                  value={skills}
                  onChange={e => setSkills(e.target.value)}
                />
              </div>
              
              <div>
                <label className="text-sm text-slate-400 mb-1 block">{t('interests_hobbies', 'Interests & Hobbies')}</label>
                <textarea 
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-orange-500/50 focus:border-transparent outline-none h-24 resize-none transition-all"
                  placeholder="e.g. Design, Data Analysis, Helping people..."
                  value={interests}
                  onChange={e => setInterests(e.target.value)}
                />
              </div>

              <button 
                onClick={handleRecommend}
                disabled={loading || !skills}
                className="w-full py-3 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.2)]"
              >
                {loading && activeTab === 'recommend' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {t('discover_careers', 'Discover Careers')}
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {activeTab === 'recommend' && (
            <div className="space-y-6">
              {!recommendations && !loading && (
                <div className="glass-card h-64 flex flex-col items-center justify-center text-center text-slate-400">
                  <Sparkles className="w-12 h-12 mb-4 opacity-20" />
                  <p>{t('dashboard_placeholder', 'Tell us your skills and click Discover Careers to let AI find your perfect match.')}</p>
                </div>
              )}
              
              {loading && (
                <div className="glass-card h-64 flex flex-col items-center justify-center text-center text-orange-400">
                  <Loader2 className="w-10 h-10 animate-spin mb-4" />
                  <p className="animate-pulse">Analyzing millions of data points...</p>
                </div>
              )}

              {recommendations && Array.isArray(recommendations) && (
                <div className="grid gap-4">
                  <h2 className="text-2xl font-bold text-white mb-2">{t('ai_career_matches', 'AI Career Matches')}</h2>
                  {recommendations.map((career, idx) => (
                    <div key={idx} className="glass-card bg-gradient-to-r from-white/5 to-transparent border-l-4 border-l-orange-500 group hover:border-l-amber-500 transition-all duration-300">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-white">{career.career_name}</h3>
                        <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-sm font-bold border border-emerald-500/20">
                          {career.match_score}% Match
                        </div>
                      </div>
                      <p className="text-slate-300 mb-4 text-sm leading-relaxed">{career.description}</p>
                      
                      <div className="mb-4">
                        <p className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-semibold">{t('key_skills_to_learn', 'Key Skills to Learn')}</p>
                        <div className="flex flex-wrap gap-2">
                          {career.required_skills?.map((skill, sIdx) => (
                            <span key={sIdx} className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-xs text-slate-300">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleGenerateRoadmap(career.career_name)}
                        className="text-orange-400 text-sm font-medium flex items-center gap-1 hover:text-orange-300 transition-colors group/btn cursor-pointer"
                      >
                        {t('generate_roadmap', 'Generate Roadmap')}
                        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="space-y-6">
              {!roadmap && !loading && (
                <div className="glass-card h-64 flex flex-col items-center justify-center text-center text-slate-400">
                  <Target className="w-12 h-12 mb-4 opacity-20" />
                  <p>{t('roadmap_placeholder', 'Select a career from your recommendations to generate a step-by-step roadmap.')}</p>
                </div>
              )}

              {loading && (
                <div className="glass-card h-64 flex flex-col items-center justify-center text-center text-violet-400">
                  <Loader2 className="w-10 h-10 animate-spin mb-4" />
                  <p className="animate-pulse">Structuring your learning journey...</p>
                </div>
              )}

              {roadmap && Array.isArray(roadmap) && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">{t('personalized_roadmap', 'Your Personalized Roadmap')}</h2>
                    <button 
                      onClick={() => handlePrint()}
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors flex items-center gap-2 border border-white/10 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      {t('save_pdf', 'Save as PDF')}
                    </button>
                  </div>
                  
                  {/* Container wrapper for PDF export to target */}
                  <div id="roadmap-timeline-container" className="rounded-xl overflow-hidden print:bg-[#0f172a] print:p-8">
                    <TimelineComponent events={roadmap} />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'resume' && (
            <div className="space-y-6">
              <div className="glass-card">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <FileText className="text-emerald-400" />
                  {t('analyze_resume_ocr', 'Analyze Your Resume (OCR)')}
                </h3>
                <p className="text-slate-400 text-sm mb-4">
                  {t('resume_uploader_desc', 'Upload your resume (PDF/Image) or paste text below. Our AI will automatically read your document.')}
                </p>

                <div className="flex flex-col gap-4 mb-4">
                  <input 
                    type="file" 
                    accept="application/pdf,image/*"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-500/10 file:text-emerald-400 hover:file:bg-emerald-500/20 cursor-pointer"
                  />
                  <div className="flex items-center gap-2 text-slate-500 text-sm font-medium uppercase">
                    <hr className="flex-1 border-white/5" /> OR <hr className="flex-1 border-white/5" />
                  </div>
                  <textarea 
                    className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white focus:ring-2 focus:ring-emerald-500/50 focus:border-transparent outline-none h-32 resize-none transition-all"
                    placeholder={t('paste_resume_placeholder', 'Paste your resume text here...')}
                    id="resumeText"
                  />
                </div>

                <button 
                  onClick={async () => {
                    const text = document.getElementById('resumeText').value;
                    if (!text && !resumeFile) return;
                    setLoading(true);
                    setResumeAnalysis(null);
                    
                    let payload = { resumeText: text };

                    try {
                      if (resumeFile) {
                        const base64 = await convertFileToBase64(resumeFile);
                        payload = {
                          fileData: base64,
                          mimeType: resumeFile.type,
                          resumeText: text // Pass text as fallback if any
                        };
                      }

                      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/resume`, {
                        method: 'POST',
                        headers: { 
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${localStorage.getItem('token')}`
                        },
                        body: JSON.stringify(payload)
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || 'Failed to analyze resume');
                      setResumeAnalysis(data.analysis);
                      if (data.analysis && data.analysis.missing_skills && data.analysis.missing_skills.length > 0) {
                        fetchRecommendedCourses(data.analysis.missing_skills);
                      }

                      // Award +30 XP for Resume analysis!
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
                  }}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading && activeTab === 'resume' ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                  {t('analyze_resume', 'Analyze Resume')}
                </button>

                {resumeAnalysis && (
                  <div className="mt-8 space-y-6 animate-fade-in border-t border-white/10 pt-6">
                    <div>
                      <h4 className="text-slate-400 font-bold mb-3 uppercase text-sm tracking-wider">{t('all_extracted_skills', 'All Extracted Skills')}</h4>
                      <div className="flex flex-wrap gap-2">
                        {resumeAnalysis.extracted_skills?.map((s, i) => (
                          <span key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-300">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-emerald-400 font-bold mb-3 uppercase text-sm tracking-wider">{t('top_matching_tech_skills', 'Top Matching Tech Skills')}</h4>
                      {resumeAnalysis.matching_skills && resumeAnalysis.matching_skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {resumeAnalysis.matching_skills.map((s, i) => (
                            <span key={i} className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg text-sm font-semibold">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-400 text-sm italic bg-black/20 p-3 rounded-lg border border-white/5 inline-block">
                          No matching skills found for a tech role.
                        </p>
                      )}
                    </div>
                    <div>
                      <h4 className="text-rose-400 font-bold mb-3 uppercase text-sm tracking-wider">{t('missing_critical_skills', 'Missing Critical Skills')}</h4>
                      <div className="flex flex-wrap gap-2">
                        {resumeAnalysis.missing_skills?.map((s, i) => (
                          <span key={i} className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-lg text-sm">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-blue-400 font-bold mb-3 uppercase text-sm tracking-wider">{t('suggested_improvements', 'Suggested Improvements')}</h4>
                      <ul className="space-y-2">
                        {resumeAnalysis.improvements?.map((imp, i) => (
                          <li key={i} className="flex gap-2 text-sm text-slate-300 bg-black/20 p-3 rounded-lg border border-white/5">
                            <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Courses Recommended for Skill Gaps */}
                    {recommendedCourses && recommendedCourses.length > 0 && (
                      <div className="space-y-4 pt-6 mt-6 border-t border-white/10">
                        <h4 className="text-blue-400 font-bold uppercase text-sm tracking-wider flex items-center gap-1.5">
                          <GraduationCap className="w-5 h-5 text-blue-400" /> {t('bridging_skill_gap', 'Bridging the Skill Gap: Suggested Courses')}
                        </h4>
                        <p className="text-slate-400 text-xs">{t('courses_tailored_desc', 'These courses are tailored to target each of your identified missing skills immediately!')}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {recommendedCourses.map((group) => (
                            group.courses?.map((course, cIdx) => (
                              <div key={`${course.id || cIdx}-${group.skill}`} className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col justify-between hover:border-blue-500/20 transition-all group">
                                <div>
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded font-bold uppercase tracking-wide border border-blue-500/10">
                                      {group.skill}
                                    </span>
                                    <span className="text-[10px] text-slate-500 font-bold uppercase">{course.platform}</span>
                                  </div>
                                  <h5 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1 mt-1">{course.title}</h5>
                                  <p className="text-slate-400 text-xs mt-1">Difficulty: {course.level} • Duration: {course.duration}</p>
                                </div>
                                <button
                                  onClick={() => handleStartCourse(course)}
                                  className="mt-3.5 w-full py-2 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/20 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  {t('start_course', 'Start Course')} <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))
                          ))}
                        </div>
                      </div>
                    )}

                    {resumeAnalysis.missing_skills?.length > 0 && (
                      <div className="pt-4 mt-4 border-t border-white/10">
                        <button 
                          onClick={() => {
                            const combinedSkills = [...(resumeAnalysis.extracted_skills || []), skills].join(', ');
                            handleGenerateRoadmap(
                              `Role matching interests: ${interests || 'General Tech'} that requires ${resumeAnalysis.missing_skills.join(', ')}`,
                              combinedSkills
                            );
                          }}
                          className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Target className="w-5 h-5" />
                          {t('generate_improvement_roadmap', 'Generate Improvement Roadmap')}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
