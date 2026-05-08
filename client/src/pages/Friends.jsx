import { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Trophy, Swords, Send, Loader2, Check, X,
  AlertCircle, Medal, HeartHandshake, ShieldAlert, BadgeCheck 
} from 'lucide-react';

const Friends = () => {
  const [friendsList, setFriendsList] = useState([]);
  const [inbound, setInbound] = useState([]);
  const [outbound, setOutbound] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [requestStatus, setRequestStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 1v1 Challenges state
  const [receivedChallenges, setReceivedChallenges] = useState([]);
  const [sentChallenges, setSentChallenges] = useState([]);
  const [challengeTargetFriend, setChallengeTargetFriend] = useState('');
  const [challengeTitle, setChallengeTitle] = useState('');
  const [sendingChallenge, setSendingChallenge] = useState(false);

  const token = localStorage.getItem('token');

  const fetchFriendsAndRequests = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/friends/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch friends details');
      
      setFriendsList(data.friends || []);
      setInbound(data.inboundPending || []);
      setOutbound(data.outboundPending || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchChallenges = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/friends/challenges`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setReceivedChallenges(data.received || []);
        setSentChallenges(data.sent || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFriendsAndRequests();
    fetchChallenges();
  }, []);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setRequestStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/friends/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ emailOrName: searchQuery })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send friend request');

      setRequestStatus('success');
      setSearchQuery('');
      fetchFriendsAndRequests(); // Refresh list to reflect outbound pending
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
      setRequestStatus('error');
    }
  };

  const handleProcessRequest = async (requestId, action) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/friends/accept`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ requestId, action })
      });
      const data = await res.json();
      if (res.ok) {
        fetchFriendsAndRequests(); // Refresh friends list
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendChallenge = async (e) => {
    e.preventDefault();
    if (!challengeTargetFriend || !challengeTitle.trim()) return;

    setSendingChallenge(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/friends/challenge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: challengeTargetFriend,
          title: challengeTitle
        })
      });
      const data = await res.json();
      if (res.ok) {
        setChallengeTitle('');
        setChallengeTargetFriend('');
        fetchChallenges(); // Refresh challenges
      } else {
        setErrorMsg(data.error || 'Failed to send study challenge');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSendingChallenge(false);
    }
  };

  const handleCompleteChallenge = async (challengeId) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/friends/challenges/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ challengeId })
      });
      if (res.ok) {
        fetchChallenges(); // Refresh challenges list
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="border-b border-white/5 pb-6">
        <span className="text-xs text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">Social Learning Core</span>
        <h1 className="text-3xl font-extrabold text-white mt-3 tracking-tight">Friends & Custom Challenges</h1>
        <p className="text-slate-400 text-sm mt-1">Connect with friends, compare XP points, and send custom study challenges to boost consistency.</p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-300 text-xs">
          <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Primary Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Hand: Friend manager & Requests */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Add Friends Section */}
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/60 backdrop-blur-xl space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5 text-blue-400" />
              Invite New Friends
            </h2>

            <form onSubmit={handleSendRequest} className="space-y-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter exact email or username..."
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
                required
              />
              <button
                type="submit"
                disabled={requestStatus === 'sending'}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {requestStatus === 'sending' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Sending Request...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Send Invitation
                  </>
                )}
              </button>
            </form>

            {requestStatus === 'success' && (
              <p className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 p-2 rounded-lg text-center">Friend request sent successfully!</p>
            )}
          </div>

          {/* Pending Inbound Invites */}
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/60 backdrop-blur-xl space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <HeartHandshake className="w-4.5 h-4.5 text-rose-400" />
              Pending Requests ({inbound.length})
            </h2>

            {inbound.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No inbound pending requests.</p>
            ) : (
              <div className="space-y-3">
                {inbound.map((inv) => (
                  <div key={inv.request_id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                    <div className="overflow-hidden pr-2">
                      <span className="block text-xs font-bold text-white truncate">{inv.name}</span>
                      <span className="block text-[10px] text-slate-500 truncate">{inv.email}</span>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => handleProcessRequest(inv.request_id, 'accept')}
                        className="p-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors cursor-pointer"
                        title="Accept Request"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleProcessRequest(inv.request_id, 'reject')}
                        className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors cursor-pointer"
                        title="Decline Request"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Outbound Invites */}
          {outbound.length > 0 && (
            <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/60 backdrop-blur-xl space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sent Invites</h3>
              <div className="space-y-2">
                {outbound.map((inv) => (
                  <div key={inv.request_id} className="p-2 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-bold truncate pr-2">{inv.name}</span>
                    <span className="text-[9px] bg-slate-500/10 text-slate-400 px-2 py-0.5 rounded-full font-bold">Pending</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Center: Friends Scoreboard List */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/40 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <h2 className="text-lg font-bold text-white">Friend Scoreboard</h2>
              </div>
              <span className="text-xs bg-white/5 text-slate-400 px-3 py-1 rounded-full font-bold">
                {friendsList.length} Active Friends
              </span>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-2">
                <Loader2 className="w-7 h-7 text-blue-500 animate-spin" />
                <p className="text-xs text-slate-500">Synchronizing friends list...</p>
              </div>
            ) : friendsList.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl">
                <Users className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <h3 className="text-white text-xs font-bold">No active friends</h3>
                <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">Invite friends by email or username on the left to start comparing gamification XP details!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {friendsList.map((fr, index) => (
                  <div 
                    key={fr.user_id}
                    className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-slate-500 w-5">{index + 1}</span>
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-500 flex items-center justify-center text-xs font-black text-white uppercase shadow-md select-none">
                        {fr.name?.substring(0, 2)}
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-white">{fr.name}</span>
                        <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Level {fr.level}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="block text-xs font-black text-yellow-400">{fr.xp} XP</span>
                      <span className="block text-[9px] text-slate-500">Ranked Friend</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 1v1 Study Duels */}
          <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/40 backdrop-blur-xl space-y-6">
            <div className="border-b border-white/5 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Swords className="w-5 h-5 text-rose-500" />
                1v1 Study Duels
              </h2>
              <p className="text-xs text-slate-400 mt-1">Issue customizable study milestones to your friends and monitor each other's progress.</p>
            </div>

            {/* Duel Creation Form */}
            {friendsList.length > 0 && (
              <form onSubmit={handleSendChallenge} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-1">
                  <select
                    value={challengeTargetFriend}
                    onChange={(e) => setChallengeTargetFriend(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#0b0f19]/80 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors h-11"
                    required
                  >
                    <option value="">Select Friend...</option>
                    {friendsList.map(fr => (
                      <option key={fr.user_id} value={fr.user_id}>{fr.name}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-1.5">
                  <input
                    type="text"
                    value={challengeTitle}
                    onChange={(e) => setChallengeTitle(e.target.value)}
                    placeholder="e.g. Complete 3 challenges, Study SQL..."
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 transition-colors h-11"
                    required
                  />
                </div>
                <div className="md:col-span-0.5">
                  <button
                    type="submit"
                    disabled={sendingChallenge}
                    className="w-full flex items-center justify-center gap-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all h-11 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {sendingChallenge ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Swords className="w-4 h-4" />
                        Duel!
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Active Duels List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Challenges Received */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Received Duels ({receivedChallenges.length})</h3>
                {receivedChallenges.length === 0 ? (
                  <p className="text-xs text-slate-600 italic">No received study duels yet.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                    {receivedChallenges.map(c => (
                      <div 
                        key={c.id} 
                        className={`p-3 border rounded-xl flex items-center justify-between ${
                          c.completed 
                            ? 'bg-emerald-500/5 border-emerald-500/10 opacity-60' 
                            : 'bg-white/5 border-white/5'
                        }`}
                      >
                        <div className="overflow-hidden pr-2">
                          <span className={`block text-xs font-bold ${c.completed ? 'line-through text-slate-500' : 'text-white'}`}>{c.title}</span>
                          <span className="block text-[9px] text-rose-400 font-bold">From: {c.challenger_name}</span>
                        </div>
                        {!c.completed && (
                          <button
                            onClick={() => handleCompleteChallenge(c.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                          >
                            Mark Done
                          </button>
                        )}
                        {c.completed && (
                          <BadgeCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Challenges Sent */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sent Duels ({sentChallenges.length})</h3>
                {sentChallenges.length === 0 ? (
                  <p className="text-xs text-slate-600 italic">No sent study duels yet.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                    {sentChallenges.map(c => (
                      <div 
                        key={c.id} 
                        className={`p-3 border rounded-xl flex items-center justify-between ${
                          c.completed 
                            ? 'bg-emerald-500/5 border-emerald-500/10 opacity-60' 
                            : 'bg-white/5 border-white/5'
                        }`}
                      >
                        <div className="overflow-hidden pr-2">
                          <span className={`block text-xs font-bold ${c.completed ? 'line-through text-slate-500' : 'text-white'}`}>{c.title}</span>
                          <span className="block text-[9px] text-slate-400">To: {c.friend_name}</span>
                        </div>
                        <div>
                          {c.completed ? (
                            <span className="text-[10px] bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded-full">Winner</span>
                          ) : (
                            <span className="text-[10px] bg-slate-500/10 text-slate-400 px-2 py-0.5 rounded-full font-bold">Active</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Friends;
