import { useState, useEffect } from 'react';
import { 
  Trophy, Medal, Award, Flame, Star, Loader2, Users, Crown,
  ArrowUp, Sparkles, AlertCircle
} from 'lucide-react';

const Leaderboard = () => {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const token = localStorage.getItem('token');

  const fetchLeaderboard = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/leaderboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch leaderboard data');
      setRankings(data || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Split podium and list
  const podium = rankings.slice(0, 3);
  const listPlayers = rankings.slice(3);

  // We want to arrange podium as: [2nd, 1st, 3rd] for classic visual podium representation
  const sortedPodium = [];
  if (podium[1]) sortedPodium.push(podium[1]); // 2nd place
  if (podium[0]) sortedPodium.push(podium[0]); // 1st place
  if (podium[2]) sortedPodium.push(podium[2]); // 3rd place

  const getPodiumColor = (rank) => {
    if (rank === 1) return 'from-yellow-400/20 to-amber-500/20 border-yellow-500 shadow-yellow-500/10 scale-105';
    if (rank === 2) return 'from-slate-300/15 to-slate-400/15 border-slate-400 shadow-slate-400/10';
    return 'from-amber-600/10 to-amber-700/10 border-amber-700 shadow-amber-700/10';
  };

  const getMedalIcon = (rank) => {
    if (rank === 1) return <Crown className="w-10 h-10 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-8 h-8 text-slate-300" />;
    return <Medal className="w-8 h-8 text-amber-700" />;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="border-b border-white/5 pb-6">
        <span className="text-xs text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">Global Standings</span>
        <h1 className="text-3xl font-extrabold text-white mt-3 tracking-tight">Gamified Student Leaderboard</h1>
        <p className="text-slate-400 text-sm mt-1">Check your rank, monitor active study streaks, and see who owns the podium this week.</p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-300 text-xs">
          <AlertCircle className="w-4.5 h-4.5" />
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-3">
          <Loader2 className="w-9 h-9 text-blue-500 animate-spin" />
          <p className="text-xs text-slate-500 font-semibold">Recalculating global ranks...</p>
        </div>
      ) : rankings.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-white/5 rounded-3xl">
          <Trophy className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <h3 className="text-white text-sm font-bold">Leaderboard is empty!</h3>
          <p className="text-xs text-slate-500 mt-1">Complete courses or submit coding contest code solutions to earn XP and rank up!</p>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Classic Podium (Top 3 Visualizer) */}
          {podium.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto items-end pt-10">
              
              {/* Render 2nd place if exists */}
              {podium[1] && (
                <div className={`glass border rounded-3xl p-6 bg-gradient-to-b ${getPodiumColor(2)} flex flex-col items-center text-center space-y-4 shadow-[0_0_25px_rgba(203,213,225,0.05)] order-2 md:order-1 relative overflow-hidden h-[300px] justify-center`}>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-transparent via-slate-400 to-transparent"></div>
                  {getMedalIcon(2)}
                  <div>
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Rank 2</span>
                    <span className="block text-base font-extrabold text-white mt-1 truncate max-w-[180px]">{podium[1].name}</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">Level {podium[1].level} Student</span>
                  </div>

                  <div className="bg-slate-400/10 border border-slate-400/25 px-4 py-1.5 rounded-full">
                    <span className="text-xs font-black text-slate-300 font-mono">{podium[1].xp} XP</span>
                  </div>
                </div>
              )}

              {/* Render 1st place if exists (Centered and highlighted) */}
              {podium[0] && (
                <div className={`glass border rounded-3xl p-6 bg-gradient-to-b ${getPodiumColor(1)} flex flex-col items-center text-center space-y-4 shadow-[0_0_35px_rgba(234,179,8,0.08)] order-1 md:order-2 relative overflow-hidden h-[340px] justify-center`}>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent animate-pulse"></div>
                  <Sparkles className="absolute top-4 right-4 w-5 h-5 text-yellow-400 animate-spin" style={{ animationDuration: '6s' }} />
                  {getMedalIcon(1)}
                  <div>
                    <span className="block text-xs font-black text-yellow-400 uppercase tracking-widest">Rank 1</span>
                    <span className="block text-lg font-black text-white mt-1 truncate max-w-[180px]">{podium[0].name}</span>
                    <span className="block text-[11px] text-yellow-400/70 font-semibold mt-0.5">Level {podium[0].level} Industry Elite</span>
                  </div>

                  <div className="bg-yellow-400/10 border border-yellow-500/25 px-5 py-2 rounded-full">
                    <span className="text-sm font-black text-yellow-400 font-mono">{podium[0].xp} XP</span>
                  </div>
                </div>
              )}

              {/* Render 3rd place if exists */}
              {podium[2] && (
                <div className={`glass border rounded-3xl p-6 bg-gradient-to-b ${getPodiumColor(3)} flex flex-col items-center text-center space-y-4 shadow-[0_0_25px_rgba(180,83,9,0.05)] order-3 md:order-3 relative overflow-hidden h-[280px] justify-center`}>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-transparent via-amber-700 to-transparent"></div>
                  {getMedalIcon(3)}
                  <div>
                    <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Rank 3</span>
                    <span className="block text-base font-extrabold text-white mt-1 truncate max-w-[180px]">{podium[2].name}</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">Level {podium[2].level} Student</span>
                  </div>

                  <div className="bg-amber-700/10 border border-amber-700/25 px-4 py-1.5 rounded-full">
                    <span className="text-xs font-black text-amber-500 font-mono">{podium[2].xp} XP</span>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Rest of Players List (Ranks 4-100) */}
          {listPlayers.length > 0 && (
            <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/40 backdrop-blur-xl max-w-4xl mx-auto space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-white/5 pb-3">
                <Users className="w-4.5 h-4.5 text-blue-400" />
                Challengers Ranking
              </h3>

              <div className="space-y-2.5">
                {listPlayers.map((player) => (
                  <div 
                    key={player.rank}
                    className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between hover:bg-white/[0.08] hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank Indicator */}
                      <span className="text-xs font-black text-slate-600 w-5">{player.rank}</span>
                      
                      {/* Avatar */}
                      <div className="w-8 h-8 rounded-full bg-slate-500/15 flex items-center justify-center text-xs font-bold text-slate-300 uppercase">
                        {player.name?.substring(0, 2)}
                      </div>

                      {/* Info */}
                      <div>
                        <span className="block text-xs font-bold text-white">{player.name}</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] text-slate-500 font-bold uppercase">Level {player.level}</span>
                          {player.streak > 1 && (
                            <span className="text-[9px] text-amber-500 font-bold uppercase flex items-center gap-0.5">
                              <Flame className="w-3 h-3 text-amber-500" />
                              {player.streak} Day Streak
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right">
                      <span className="block text-xs font-black text-slate-300 font-mono">{player.xp} XP</span>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default Leaderboard;
