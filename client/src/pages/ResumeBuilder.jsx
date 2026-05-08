import { useState } from 'react';
import { FileText, Download, Sparkles, Plus, Trash2, Loader2, ArrowRight, Mail } from 'lucide-react';

const ResumeBuilder = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState([{ role: '', company: '', duration: '' }]);
  const [projects, setProjects] = useState([{ title: '', tech: '' }]);

  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [testEmailUrl, setTestEmailUrl] = useState(null);

  const addExperience = () => {
    setExperience([...experience, { role: '', company: '', duration: '' }]);
  };

  const removeExperience = (idx) => {
    setExperience(experience.filter((_, i) => i !== idx));
  };

  const updateExperience = (idx, field, value) => {
    const updated = experience.map((item, i) => {
      if (i === idx) return { ...item, [field]: value };
      return item;
    });
    setExperience(updated);
  };

  const addProject = () => {
    setProjects([...projects, { title: '', tech: '' }]);
  };

  const removeProject = (idx) => {
    setProjects(projects.filter((_, i) => i !== idx));
  };

  const updateProject = (idx, field, value) => {
    const updated = projects.map((item, i) => {
      if (i === idx) return { ...item, [field]: value };
      return item;
    });
    setProjects(updated);
  };

  const handleBuild = async (e) => {
    e.preventDefault();
    setLoading(true);
    setEmailSent(false);
    setTestEmailUrl(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/resume/build`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ name, email, skills, experience, projects })
      });
      const data = await res.json();
      setResumeData(data);

      // Automatically send compiled resume to email
      setEmailing(true);
      try {
        const emailRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/resume/email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ resumeData: data })
        });
        const emailData = await emailRes.json();
        if (emailRes.ok && emailData.success) {
          setEmailSent(true);
          if (emailData.testUrl) {
            setTestEmailUrl(emailData.testUrl);
          }
        }
      } catch (emailErr) {
        console.error("Auto-email delivery failed:", emailErr);
      } finally {
        setEmailing(false);
      }

      // Track activity
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ action: "resume_generation", data: { name } })
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!resumeData) return;
    const originalBody = document.body.innerHTML;

    const experiencesHtml = resumeData.experience?.map(exp => `
      <div class="item">
        <div class="item-header">
          <span>${exp.role} &mdash; ${exp.company}</span>
          <span>${exp.duration}</span>
        </div>
        <ul class="bullets">
          ${exp.bullets?.map(b => `<li>${b}</li>`).join('')}
        </ul>
      </div>
    `).join('') || '';

    const projectsHtml = resumeData.projects?.map(proj => `
      <div class="item">
        <div class="item-header">
          <span>${proj.title}</span>
          <span>${proj.tech}</span>
        </div>
        <ul class="bullets">
          ${proj.bullets?.map(b => `<li>${b}</li>`).join('')}
        </ul>
      </div>
    `).join('') || '';

    document.body.innerHTML = `
      <html>
        <head>
          <title>Resume_${resumeData.name.replace(/\s+/g, '_')}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #1e293b;
              background: white;
              padding: 50px;
            }
            .resume-container {
              max-width: 800px;
              margin: 0 auto;
            }
            h1 { font-size: 32px; margin-bottom: 5px; font-weight: 800; letter-spacing: -0.5px; color: #0f172a; }
            .meta { color: #64748b; font-size: 14px; margin-bottom: 25px; display: flex; gap: 15px; }
            h2 { font-size: 16px; border-bottom: 2px solid #cbd5e1; padding-bottom: 6px; margin-top: 30px; margin-bottom: 15px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #334155; }
            .item { margin-bottom: 20px; }
            .item-header { display: flex; justify-content: space-between; font-weight: 700; font-size: 14px; color: #1e293b; }
            .bullets { margin-left: 20px; margin-top: 6px; font-size: 13px; color: #334155; line-height: 1.6; }
            .bullets li { margin-bottom: 4px; }
            .skills-list { font-size: 13px; color: #334155; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div class="resume-container">
            <h1>${resumeData.name}</h1>
            <div class="meta">
              <span>${resumeData.email}</span>
              <span>&bull;</span>
              <span>Portfolio Candidate</span>
            </div>

            <h2>Technical Skills</h2>
            <div class="skills-list">
              <strong>Core Skills:</strong> ${resumeData.skills?.join(', ')}
            </div>

            <h2>Professional Experience</h2>
            ${experiencesHtml}

            <h2>Projects</h2>
            ${projectsHtml}
          </div>
        </body>
      </html>
    `;

    window.print();
    window.location.reload();
  };

  const handleEmailResume = async () => {
    if (!resumeData) return;
    setEmailing(true);
    setEmailSent(false);
    setTestEmailUrl(null);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/resume/email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ resumeData })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmailSent(true);
        if (data.testUrl) {
          setTestEmailUrl(data.testUrl);
        } else {
          alert(`Success! Resume successfully sent to: ${resumeData.email}`);
        }
      } else {
        alert(data.error || "Failed to send email");
      }
    } catch (err) {
      console.error(err);
      alert("Error sending email: " + err.message);
    } finally {
      setEmailing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
          <FileText className="text-blue-400" /> AI Auto-Resume Builder
        </h1>
        <p className="text-slate-400">Compile your achievements. Gemini will write professional impact-driven bullet points automatically.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Sheet */}
        <div className="glass-card space-y-6 max-h-[85vh] overflow-y-auto">
          <h2 className="text-lg font-bold text-white">Your Credentials</h2>
          <form onSubmit={handleBuild} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jayanth S"
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. jayanth@example.com"
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Skills (comma-separated)</label>
              <input
                type="text"
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, JavaScript, Python, PostgreSQL, REST APIs..."
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* Experience Group */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Experience Block</span>
                <button
                  type="button"
                  onClick={addExperience}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Job
                </button>
              </div>

              {experience.map((exp, idx) => (
                <div key={idx} className="p-4 bg-black/20 border border-white/5 rounded-2xl relative space-y-3">
                  {experience.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExperience(idx)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Role (e.g. Intern)"
                      value={exp.role}
                      onChange={(e) => updateExperience(idx, 'role', e.target.value)}
                      className="bg-black/20 border border-white/10 rounded-xl p-2 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                      className="bg-black/20 border border-white/10 rounded-xl p-2 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={exp.duration}
                      onChange={(e) => updateExperience(idx, 'duration', e.target.value)}
                      className="bg-black/20 border border-white/10 rounded-xl p-2 text-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Projects Group */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Projects Block</span>
                <button
                  type="button"
                  onClick={addProject}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>

              {projects.map((proj, idx) => (
                <div key={idx} className="p-4 bg-black/20 border border-white/5 rounded-2xl relative space-y-3">
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProject(idx)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={proj.title}
                      onChange={(e) => updateProject(idx, 'title', e.target.value)}
                      className="bg-black/20 border border-white/10 rounded-xl p-2 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Tech Used"
                      value={proj.tech}
                      onChange={(e) => updateProject(idx, 'tech', e.target.value)}
                      className="bg-black/20 border border-white/10 rounded-xl p-2 text-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Drafting Professional Resume...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-400" /> Optimize & Build Resume
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Resume Sheet View */}
        <div className="lg:col-span-1 flex flex-col justify-between max-h-[85vh]">
          {resumeData ? (
            <div className="flex-1 flex flex-col justify-between gap-6 overflow-hidden">
              {/* Printable sheet container */}
              <div 
                id="resume-sheet" 
                className="flex-1 bg-white text-slate-800 rounded-3xl p-8 overflow-y-auto shadow-2xl border border-white/10 text-left scale-[0.98] origin-top font-sans"
              >
                <div className="border-b border-slate-200 pb-4 mb-4">
                  <h1 className="text-2xl font-extrabold text-slate-900">{resumeData.name}</h1>
                  <p className="text-xs text-slate-500">{resumeData.email} &bull; Portfolio Candidate</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Technical Skills</h3>
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold">{resumeData.skills?.join(', ')}</p>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Professional Experience</h3>
                    {resumeData.experience?.map((exp, i) => (
                      <div key={i} className="mb-4">
                        <div className="flex justify-between text-xs font-bold text-slate-800">
                          <span>{exp.role} &mdash; {exp.company}</span>
                          <span className="text-slate-500">{exp.duration}</span>
                        </div>
                        <ul className="list-disc pl-4 text-[11px] text-slate-600 mt-1.5 space-y-1">
                          {exp.bullets?.map((b, bi) => <li key={bi}>{b}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Projects</h3>
                    {resumeData.projects?.map((proj, i) => (
                      <div key={i} className="mb-3">
                        <div className="flex justify-between text-xs font-bold text-slate-800">
                          <span>{proj.title}</span>
                          <span className="text-slate-500">{proj.tech}</span>
                        </div>
                        <ul className="list-disc pl-4 text-[11px] text-slate-600 mt-1.5 space-y-1">
                          {proj.bullets?.map((b, bi) => <li key={bi}>{b}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={handleDownloadPDF}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-2xl border border-white/10 transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-blue-400" /> Download PDF
                  </button>
                  <button
                    onClick={handleEmailResume}
                    disabled={emailing}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 border border-emerald-500/20"
                  >
                    {emailing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Resend Email
                  </button>
                </div>

                {emailSent && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-300 text-sm flex flex-col md:flex-row items-center justify-between gap-3 animate-fade-in">
                    <div className="text-left">
                      <span className="font-bold block">🎉 Resume Emailed Successfully!</span>
                      {testEmailUrl && (
                        <p className="text-xs text-slate-400 mt-0.5">Using Ethereal Mail Server. Open the inbox to download your PDF attachment!</p>
                      )}
                    </div>
                    {testEmailUrl && (
                      <a
                        href={testEmailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 shrink-0"
                      >
                        Open Test Inbox <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-center p-12 glass-card text-slate-400">
              <FileText className="w-16 h-16 text-slate-600 mb-4 animate-bounce" />
              <h3 className="font-bold text-white text-lg mb-1">Your Draft Awaits</h3>
              <p className="text-xs leading-relaxed max-w-sm">Complete the credentials forms on the left. Gemini will structure them instantly into a vector PDF template!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
