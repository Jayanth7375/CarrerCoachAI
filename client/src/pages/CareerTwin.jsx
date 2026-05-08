import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Shield, Zap, Target, Loader2, Sparkles, Activity } from 'lucide-react';

const CareerTwin = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [twin, setTwin] = useState(null);

  const fetchTwinData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/futuristic/career-twin`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (res.ok) {
        setTwin(data.twinData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTwinData();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <Users className="text-indigo-400 w-9 h-9" />
            {t('ai_career_twin_hub', 'AI Career Twin & Skill DNA Hub')}
          </h1>
          <p className="text-slate-400 text-lg">
            {t('career_twin_desc', 'Explore your virtual learning archetype, consistency indicators, and your interactive Skill DNA Tree.')}
          </p>
        </div>
        <button
          onClick={fetchTwinData}
          disabled={loading}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl border border-indigo-500/30 transition-all flex items-center gap-2 cursor-pointer text-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {t('recompute_twin', 'Sync Career Twin')}
        </button>
      </header>

      {loading && (
        <div className="glass-card h-96 flex flex-col items-center justify-center text-center text-indigo-400">
          <Loader2 className="w-12 h-12 animate-spin mb-4" />
          <p className="animate-pulse text-lg">{t('loading_cyber_archetype', 'Synthesizing user telemetry, study streak quotients, and skill maps...')}</p>
        </div>
      )}

      {!twin && !loading && (
        <div className="glass-card h-96 flex flex-col items-center justify-center text-center text-slate-400">
          <Shield className="w-16 h-16 mb-4 opacity-20 text-indigo-400 animate-pulse" />
          <p>{t('no_twin_data', 'Failed to retrieve twin telemetry. Please click Sync to re-try.')}</p>
        </div>
      )}

      {twin && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
          
          {/* Virtual Career Twin Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card relative overflow-hidden bg-gradient-to-b from-indigo-900/20 to-black/20 border-indigo-500/20 shadow-[0_0_25px_rgba(99,102,241,0.15)] flex flex-col items-center p-6 text-center">
              
              {/* Glowing Holographic Avatar Ring */}
              <div className="relative w-32 h-32 flex items-center justify-center mt-4">
                <div className="absolute inset-0 rounded-full border border-indigo-500/20 animate-ping opacity-75" />
                <div className="absolute inset-1 rounded-full border-2 border-dashed border-indigo-400/40 animate-spin" />
                <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-full flex items-center justify-center shadow-lg relative z-10">
                  <Users className="w-12 h-12 text-white" />
                </div>
              </div>

              <h2 className="text-2xl font-extrabold text-white mt-6">{twin.archetype}</h2>
              <p className="text-xs text-indigo-400 uppercase tracking-widest font-bold mt-1">Virtual AI Career Twin</p>

              <blockquote className="text-xs italic text-slate-300 mt-4 px-4 bg-black/40 py-3 rounded-xl border border-white/5 relative leading-relaxed">
                "{twin.twin_quote}"
              </blockquote>

              {/* Core Attributes Index Metrics */}
              <div className="w-full space-y-3.5 mt-6">
                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Intelligence Index</span>
                  <span className="text-indigo-400">{twin.intelligence_index}%</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div style={{ width: `${twin.intelligence_index}%` }} className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-full" />
                </div>

                <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Consistency Rate</span>
                  <span className="text-emerald-400">{twin.consistency_rate}%</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                  <div style={{ width: `${twin.consistency_rate}%` }} className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full rounded-full" />
                </div>

                <div className="text-xs text-slate-400 font-bold uppercase mt-2 text-left">
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded uppercase tracking-wider font-extrabold">
                    Learning Style: {twin.learning_pacing}
                  </span>
                </div>
              </div>

            </div>

            {/* Twin Attributes Ratings */}
            <div className="glass-card space-y-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" />
                Career Twin Attributes
              </h3>
              <div className="space-y-3">
                {twin.character_attributes?.map((attr, idx) => (
                  <div key={idx} className="space-y-1 bg-black/20 p-3 rounded-xl border border-white/5">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-300">{attr.attribute}</span>
                      <span className="text-indigo-400">{attr.value}</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div style={{ width: `${attr.value}%` }} className="bg-indigo-500 h-full rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Interactive Skill DNA Map Panel */}
          <div className="lg:col-span-2">
            <div className="glass-card flex flex-col h-full relative min-h-[500px]">
              
              <div className="absolute top-4 left-4 flex items-center gap-1.5 text-xs text-indigo-400 font-bold uppercase tracking-wider z-20">
                <Zap className="w-4 h-4" />
                Interactive Skill DNA Tree Map
              </div>

              {/* Dynamic Interactive SVG Tree canvas */}
              <div className="flex-1 w-full bg-black/40 border border-white/5 rounded-2xl overflow-hidden relative min-h-[450px]">
                <svg className="w-full h-full absolute inset-0" style={{ pointerEvents: 'auto' }}>
                  
                  {/* Grid background network layout */}
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />

                  {/* Draw Connecting Links */}
                  {twin.skill_dna_tree?.links?.map((link, idx) => {
                    const sourceNode = twin.skill_dna_tree.nodes.find(n => n.id === link.source);
                    const targetNode = twin.skill_dna_tree.nodes.find(n => n.id === link.target);
                    if (!sourceNode || !targetNode) return null;
                    
                    // Convert % coordinates relative to actual drawing scale
                    const x1 = `${sourceNode.x}%`;
                    const y1 = `${sourceNode.y}%`;
                    const x2 = `${targetNode.x}%`;
                    const y2 = `${targetNode.y}%`;

                    return (
                      <g key={`link-${idx}`}>
                        <line 
                          x1={x1} y1={y1} x2={x2} y2={y2} 
                          stroke="rgba(99, 102, 241, 0.2)" 
                          strokeWidth="3"
                          className="animate-pulse"
                        />
                        <line 
                          x1={x1} y1={y1} x2={x2} y2={y2} 
                          stroke="rgba(129, 140, 248, 0.5)" 
                          strokeWidth="1.5"
                          strokeDasharray="8 6"
                          className="animate-spin"
                          style={{ animationDuration: '60s', transformOrigin: 'center' }}
                        />
                      </g>
                    );
                  })}

                  {/* Draw Circular Nodes */}
                  {twin.skill_dna_tree?.nodes?.map((node, idx) => {
                    const cx = `${node.x}%`;
                    const cy = `${node.y}%`;

                    return (
                      <g key={`node-${idx}`} className="group cursor-pointer">
                        {/* Glowing node outer circle rings */}
                        <circle 
                          cx={cx} cy={cy} r="18" 
                          fill="rgba(99, 102, 241, 0.05)" 
                          stroke="rgba(99, 102, 241, 0.15)" 
                          strokeWidth="1"
                          className="group-hover:scale-125 transition-transform duration-300"
                        />
                        <circle 
                          cx={cx} cy={cy} r="12" 
                          fill={node.id === 'core' ? "rgba(99, 102, 241, 0.3)" : "rgba(16, 185, 129, 0.2)"} 
                          stroke={node.id === 'core' ? "#6366f1" : "#10b981"} 
                          strokeWidth="2"
                        />
                        {/* Floating Node Label */}
                        <text 
                          x={cx} y={`${node.y + 6}%`} 
                          fill="white" 
                          textAnchor="middle" 
                          className="text-[10px] font-extrabold select-none pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                        >
                          {node.label}
                        </text>
                        {/* Node Hover Tooltip information values */}
                        <title>{`${node.label} - Mastery: ${node.mastery}%`}</title>
                      </g>
                    );
                  })}

                </svg>
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default CareerTwin;
