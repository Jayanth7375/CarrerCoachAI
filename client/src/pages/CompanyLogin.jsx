import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Building, ArrowRight, Loader2 } from 'lucide-react';
import { FallingPattern } from '@/components/ui/falling-pattern';

const CompanyLogin = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isRegister ? '/api/company/register' : '/api/company/login';
    const payload = isRegister 
      ? { company_name: companyName, email, password } 
      : { email, password };

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('isCompany', 'true');
      localStorage.setItem('companyName', isRegister ? data.company.name : data.company.name);
      
      // Notify parent elements of auth state changes
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('authUpdated'));

      navigate('/company/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center min-h-[80vh] px-4 relative overflow-hidden">
      {/* Falling Pattern Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <FallingPattern className="h-full w-full" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="glass-card relative overflow-hidden group">
          {/* Neon gradient background glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative glass bg-[#030303]/90 p-8 rounded-2xl border border-white/5">
            <div className="text-center mb-8">
              <div className="inline-flex p-3 bg-orange-500/10 text-orange-400 rounded-2xl mb-4 border border-orange-500/10">
                <Building className="w-8 h-8 animate-pulse" />
              </div>
              <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-orange-400">
                {isRegister ? 'Employer Signup' : 'Employer Portal'}
              </h1>
              <p className="text-slate-400 text-sm">
                {isRegister ? 'Register your company to source AI-matched talent' : 'Log in to manage job posts and matched candidates'}
              </p>
            </div>

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-sm mb-6 text-center animate-pulse">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {isRegister && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300 ml-1">Company Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Building className="h-5 w-5 text-slate-500" />
                    </div>
                    <input 
                      type="text" 
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 outline-none transition-all text-white placeholder:text-slate-500"
                      placeholder="Acme Corp"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 ml-1">Work Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-500" />
                  </div>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 outline-none transition-all text-white placeholder:text-slate-500"
                    placeholder="hiring@acme.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300 ml-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-500" />
                  </div>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 outline-none transition-all text-white placeholder:text-slate-500"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white rounded-xl font-bold transition-all shadow-xl shadow-orange-500/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group mt-4 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    {isRegister ? 'Register Company' : 'Employer Access'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/5 text-center text-sm text-slate-400">
              {isRegister ? 'Already registered?' : 'Need to recruit talent?'}
              <button 
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-orange-400 hover:text-orange-300 font-bold ml-1.5 transition-colors cursor-pointer"
              >
                {isRegister ? 'Sign in here' : 'Create an employer account'}
              </button>
            </div>

            <div className="mt-4 text-center">
              <Link to="/login" className="text-slate-500 hover:text-slate-300 text-xs transition-colors">
                Are you a student/candidate? Go to Candidate Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyLogin;
