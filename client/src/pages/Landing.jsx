import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield, Rocket, Target } from 'lucide-react';
import { ParticleTextEffect } from '@/components/ui/particle-text-effect';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] text-center px-4 relative z-10 py-12">
      {/* Little floating brand accent */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold mb-6 uppercase tracking-wider animate-pulse">
        <Sparkles className="w-4.5 h-4.5" />
        Introducing next-gen career design
      </div>

      {/* Page Title */}
      <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-3xl mb-2">
        Navigate Your Future with{' '}
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 via-orange-400 to-orange-500">
          CareerPilot
        </span>
      </h1>

      {/* Particle Canvas Area */}
      <div className="w-full max-w-4xl h-[320px] md:h-[400px] flex items-center justify-center overflow-hidden mb-4 rounded-xl relative">
        <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-transparent z-10 pointer-events-none" />
        <ParticleTextEffect words={["CareerPilot", "AI Coach", "Roadmaps", "Future Ready", "CareerPilot"]} />
      </div>

      {/* Hero Subtitle Description */}
      <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-light">
        A premium, hyper-intelligent career ecosystem. Analyze your GitHub repository, generate custom AI roadmaps, build high-converting resumes, and match with global tech employers in real time.
      </p>

      {/* Call To Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mb-16 w-full max-w-md mx-auto">
        <button
          onClick={() => navigate('/register')}
          className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] flex items-center justify-center gap-2 group cursor-pointer"
        >
          Get Started Now
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          onClick={() => navigate('/company/login')}
          className="w-full sm:w-auto px-8 py-4 bg-[#030303]/80 border border-white/10 hover:border-orange-500/30 hover:bg-orange-500/5 text-slate-300 hover:text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          Employer Access
        </button>
      </div>

      {/* Premium Tech Trust Badges / Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl w-full border-t border-white/5 pt-12 text-left">
        <div className="flex gap-4 p-4 rounded-xl bg-white/[0.01] border border-white/5 hover:border-orange-500/10 transition-all">
          <div className="p-3 rounded-lg bg-orange-500/5 text-orange-400 border border-orange-500/10 h-fit">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-white font-bold text-base mb-1">Precision Matchmaking</h3>
            <p className="text-slate-500 text-sm">Deep learning neural matching matching you directly with vacancies.</p>
          </div>
        </div>

        <div className="flex gap-4 p-4 rounded-xl bg-white/[0.01] border border-white/5 hover:border-orange-500/10 transition-all">
          <div className="p-3 rounded-lg bg-orange-500/5 text-orange-400 border border-orange-500/10 h-fit">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-white font-bold text-base mb-1">Interactive AI Roadmaps</h3>
            <p className="text-slate-500 text-sm">Actionable milestones generated automatically to fit your exact level.</p>
          </div>
        </div>

        <div className="flex gap-4 p-4 rounded-xl bg-white/[0.01] border border-white/5 hover:border-orange-500/10 transition-all">
          <div className="p-3 rounded-lg bg-orange-500/5 text-orange-400 border border-orange-500/10 h-fit">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-white font-bold text-base mb-1">Automated Verification</h3>
            <p className="text-slate-500 text-sm">Verify skill compliance securely via certificate parsing pipelines.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
