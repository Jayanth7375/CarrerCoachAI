import { useState, useEffect } from 'react';
import { Upload, Award, ShieldCheck, Sparkles, Loader2, ArrowRight, CheckCircle2, RefreshCw, Trash, Info, AlertTriangle } from 'lucide-react';

const CertificateUpload = () => {
  const [file, setFile] = useState(null);
  const [fileBase64, setFileBase64] = useState('');
  const [fileType, setFileType] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [scanning, setScanning] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [error, setError] = useState('');
  
  // Results display
  const [analysisResult, setAnalysisResult] = useState(null);
  
  // Historical certs
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/certificates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading certificate history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      setError('Please upload a valid certificate image (PNG, JPG, or JPEG).');
      return;
    }

    setFile(selectedFile);
    setError('');

    // Read and convert to Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      // Extract base64 representation without data:image/png;base64, prefix
      const base64String = reader.result.split(',')[1];
      setFileBase64(base64String);
      setFileType(selectedFile.type);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!fileBase64) {
      setError('Please choose a certificate file to upload.');
      return;
    }

    setScanning(true);
    setError('');
    setUploadStatus('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/certificates/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fileData: fileBase64,
          mimeType: fileType,
          title: customTitle || file.name
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze and verify certificate.');
      }

      setAnalysisResult(data.analysis);
      setUploadStatus('Certificate parsed and verified!');
      
      // Reset upload inputs
      setFile(null);
      setFileBase64('');
      setCustomTitle('');
      
      // Refresh list
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setScanning(false);
    }
  };

  const handleImportSkills = async (certificateId) => {
    try {
      setError('');
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/certificates/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ certificateId })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to import skills');
      }

      alert(data.message);
      // Clear analysis preview once successfully imported
      setAnalysisResult(null);
      setUploadStatus('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="pb-6 border-b border-white/5">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2 tracking-tight">
          <Award className="text-blue-400 w-8 h-8" /> Certificate Verification Hub
        </h1>
        <p className="text-slate-400 mt-1">Upload technical certificate scans to run Gemini Multimodal OCR verification, extract certified skills, and directly map credentials.</p>
      </header>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm text-center">
          {error}
        </div>
      )}

      {uploadStatus && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm text-center flex items-center justify-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" /> {uploadStatus}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Workspace: File upload forms */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Upload className="text-blue-400 w-5 h-5" /> Submit Certificate Scan
            </h3>

            {scanning ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Loader2 className="w-12 h-12 animate-spin text-blue-400 mb-4" />
                <p className="text-sm font-bold text-white">Gemini OCR Scanning...</p>
                <p className="text-xs text-slate-500 text-center max-w-xs mt-1">Processing layout vectors, parsing course descriptions, and matching skill catalogs natively.</p>
              </div>
            ) : (
              <form onSubmit={handleVerify} className="space-y-4">
                {/* File picker */}
                <div className="border border-dashed border-white/10 hover:border-blue-500/30 rounded-2xl p-6 text-center cursor-pointer transition-colors relative group bg-white/5">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                  />
                  <Upload className="w-8 h-8 text-slate-400 group-hover:text-blue-400 transition-colors mx-auto mb-3" />
                  <p className="text-sm font-bold text-white mb-1">
                    {file ? file.name : 'Choose scan image'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Supports JPG, PNG, or JPEG formats.
                  </p>
                </div>

                {file && (
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Custom Track Title (Optional)</label>
                    <input 
                      type="text" 
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white focus:ring-2 focus:ring-blue-500/50 text-sm placeholder:text-slate-500"
                      placeholder="e.g. Meta Front-End Developer Certificate"
                    />
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={!fileBase64}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
                >
                  <Sparkles className="w-4 h-4" /> Verify Credentials
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Live Analysis Showcase card */}
        <div className="lg:col-span-2">
          {analysisResult ? (
            <div className="glass-card border border-blue-500/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/5 blur-2xl rounded-full"></div>
              
              <div className="relative space-y-6">
                <header className="flex items-center justify-between pb-4 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
                    <div>
                      <h3 className="text-xl font-bold text-white leading-tight">{analysisResult.title}</h3>
                      <p className="text-xs text-slate-400">Issued by {analysisResult.issuer}</p>
                    </div>
                  </div>

                  {/* Career relevance circular indicator */}
                  <div className="p-3 bg-blue-500/10 rounded-2xl flex flex-col items-center shrink-0 w-24">
                    <span className="text-2xl font-extrabold text-blue-400">{analysisResult.relevance_score}%</span>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Relevance Index</span>
                  </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Extracted Skills */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Extracted Skill Attributes</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.extracted_skills && analysisResult.extracted_skills.map((skill, sIdx) => (
                        <span key={sIdx} className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg text-xs font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Careers aligned */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Primary Aligned Careers</h4>
                    <div className="space-y-1.5">
                      {analysisResult.suggested_careers && analysisResult.suggested_careers.map((career, cIdx) => (
                        <div key={cIdx} className="text-sm text-slate-300 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                          {career}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex justify-end">
                  <button 
                    onClick={() => handleImportSkills(history[0]?.id)}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg flex items-center gap-1.5 group cursor-pointer"
                  >
                    Import Verified Skills 
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card h-full flex flex-col items-center justify-center py-16 text-slate-400 border border-dashed border-white/10 rounded-2xl bg-white/5">
              <Award className="w-16 h-16 text-slate-500 mb-4" />
              <p className="text-white font-bold text-base mb-1">Upload Workspace Ready</p>
              <p className="text-xs text-slate-500 max-w-sm text-center">Drag certificate image file into dropzone workspace on the left to start parsing credentials.</p>
            </div>
          )}
        </div>
      </div>

      {/* Historical List of verified credentials */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="text-slate-400 w-5 h-5" /> Your Verified Credentials Log
        </h3>

        {loadingHistory ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
          </div>
        ) : history.length === 0 ? (
          <p className="text-sm text-slate-500 italic py-4">No verified credentials logged yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.map((cert) => (
              <div key={cert.id} className="glass-card hover:border-emerald-500/20 transition-colors flex items-center justify-between gap-6 p-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-white truncate leading-snug">{cert.title}</span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">Issuer: {cert.issuer}</span>
                    <span className="block text-xs text-emerald-400 mt-1.5 font-bold truncate">Skills: {cert.extracted_skills}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-slate-300">
                    Relevance: {cert.relevance_score}%
                  </span>
                  
                  <button
                    onClick={() => handleImportSkills(cert.id)}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
                  >
                    Import Skills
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

export default CertificateUpload;
