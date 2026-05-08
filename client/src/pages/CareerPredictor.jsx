import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, AlertTriangle, ShieldCheck, DollarSign, Loader2, Sparkles, Brain } from 'lucide-react';

const CareerPredictor = () => {
  const { t } = useTranslation();
  const [career, setCareer] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!career.trim()) return;
    setLoading(true);
    setPrediction(null);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/futuristic/career-prediction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ career, skills })
      });
      const data = await res.json();
      if (res.ok) {
        setPrediction(data.prediction);
      } else {
        alert(data.error || "Failed to generate predictions.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
          <Brain className="text-violet-400 w-9 h-9" />
          {t('career_future_predictor', 'AI Career Future Predictor')}
        </h1>
        <p className="text-slate-400 text-lg">
          {t('career_future_desc', 'Predict salaries, market growth trajectories, and AI replacement index risks.')}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-1">
          <form onSubmit={handlePredict} className="glass-card space-y-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="text-blue-400" />
              {t('analyze_career_market', 'Analyze Career Market')}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-1">
                  {t('target_career_title', 'Target Career Title')}
                </label>
                <input
                  type="text"
                  value={career}
                  onChange={(e) => setCareer(e.target.value)}
                  placeholder="e.g. React Developer, Cybersecurity Analyst..."
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-1">
                  {t('your_skills_filter', 'Your Skills & Tech Stack')}
                </label>
                <textarea
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. JavaScript, AWS, SQL, Python..."
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 h-28 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !career.trim()}
                className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <TrendingUp className="w-5 h-5" />}
                {t('forecast_career_future', 'Forecast Career Future')}
              </button>
            </div>
          </form>
        </div>

        {/* Prediction Results Panel */}
        <div className="lg:col-span-2">
          {!prediction && !loading && (
            <div className="glass-card h-80 flex flex-col items-center justify-center text-center text-slate-400">
              <TrendingUp className="w-16 h-16 mb-4 opacity-20 text-violet-400 animate-pulse" />
              <p>{t('career_prediction_placeholder', 'Enter a career title and click Forecast to query Gemini Market Intel.')}</p>
            </div>
          )}

          {loading && (
            <div className="glass-card h-80 flex flex-col items-center justify-center text-center text-violet-400">
              <Loader2 className="w-12 h-12 animate-spin mb-4" />
              <p className="animate-pulse text-lg">{t('evaluating_industry_trends', 'Evaluating industry saturation and automation trends...')}</p>
            </div>
          )}

          {prediction && (
            <div className="space-y-6 animate-fade-in">
              {/* Financial & AI Risk Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* AI Replacement Risk Gauge */}
                <div className="glass-card flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-white/5 to-transparent">
                  <div className="absolute top-4 left-4 flex items-center gap-1.5 text-xs text-rose-400 font-bold uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    {t('automation_risk', 'AI Automation Risk')}
                  </div>
                  
                  {/* Circular Gauge */}
                  <div className="relative w-36 h-36 flex items-center justify-center mt-6">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                      <circle 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        stroke={prediction.replacement_risk_score > 60 ? "#ef4444" : prediction.replacement_risk_score > 35 ? "#f59e0b" : "#10b981"} 
                        strokeWidth="8" 
                        fill="transparent" 
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 - (251.2 * prediction.replacement_risk_score) / 100}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-white">{prediction.replacement_risk_score}%</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                        {prediction.replacement_risk_score > 60 ? t('high', 'High') : prediction.replacement_risk_score > 35 ? t('moderate', 'Moderate') : t('low', 'Low')}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 text-center mt-4">
                    {t('risk_disclaimer', 'Automation factor evaluates repetitive logic patterns and cognitive tasks.')}
                  </p>
                </div>

                {/* Salary Benchmarks */}
                <div className="glass-card space-y-4 bg-gradient-to-br from-white/5 to-transparent">
                  <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" />
                    {t('annual_salary_benchmarks', 'Salary Projections')}
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-black/20 rounded-xl border border-white/5">
                      <span className="text-xs text-slate-400 font-bold uppercase">{t('entry_level', 'Entry-Level')}</span>
                      <span className="text-lg font-bold text-emerald-400">{prediction.salary_entry}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-black/20 rounded-xl border border-white/5">
                      <span className="text-xs text-slate-400 font-bold uppercase">{t('mid_career', 'Mid-Career')}</span>
                      <span className="text-lg font-bold text-blue-400">{prediction.salary_mid}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-black/20 rounded-xl border border-white/5">
                      <span className="text-xs text-slate-400 font-bold uppercase">{t('senior_executive', 'Senior Executive')}</span>
                      <span className="text-lg font-bold text-violet-400">{prediction.salary_senior}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Demand Trend Vector Graph */}
              <div className="glass-card">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="text-violet-400" />
                  10-Year Market Volume Trend Forecast (2026-2036)
                </h3>
                <div className="h-44 w-full flex items-end gap-3 justify-between pt-4 bg-black/20 p-4 rounded-xl border border-white/5">
                  {prediction.demand_forecast?.map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center flex-1 group">
                      <div className="text-[10px] font-bold text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                        {item.demand_index}%
                      </div>
                      <div 
                        style={{ height: `${item.demand_index}%` }}
                        className="w-full max-w-[40px] bg-gradient-to-t from-blue-600/50 to-violet-500 rounded-t-md transition-all duration-1000"
                      />
                      <span className="text-xs text-slate-400 font-semibold mt-2">{item.year}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Analytical Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Automation Factors */}
                <div className="glass-card bg-rose-500/5 border-rose-500/10">
                  <h4 className="text-sm font-bold text-rose-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Automation Susceptibilities
                  </h4>
                  <ul className="space-y-2">
                    {prediction.replacement_factors?.map((fact, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed bg-black/20 p-2.5 rounded-lg border border-white/5">
                        <span className="text-rose-500 font-bold mt-0.5">•</span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Human Shield Strategies */}
                <div className="glass-card bg-emerald-500/5 border-emerald-500/10">
                  <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Human-Defense Mitigation Strategies
                  </h4>
                  <ul className="space-y-2">
                    {prediction.mitigation_strategies?.map((strat, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed bg-black/20 p-2.5 rounded-lg border border-white/5">
                        <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                        <span>{strat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareerPredictor;
