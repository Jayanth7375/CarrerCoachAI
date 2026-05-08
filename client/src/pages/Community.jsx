import { useState, useEffect } from 'react';
import { 
  MessageSquare, Users, Sparkles, Send, Loader2, ArrowRight,
  MessageCircle, Globe, BadgeAlert, Plus, HelpCircle 
} from 'lucide-react';

const Community = () => {
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null); // null = General Feed

  const [loadingPosts, setLoadingPosts] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [posting, setPosting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Comments state: mapping from postId -> comments array
  const [commentsMap, setCommentsMap] = useState({});
  const [expandedComments, setExpandedComments] = useState({}); // postId -> bool
  const [newCommentText, setNewCommentText] = useState({}); // postId -> string
  const [loadingComments, setLoadingComments] = useState({}); // postId -> bool

  const token = localStorage.getItem('token');

  const fetchSkillGroups = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/community/skill-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setGroups(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPosts = async (groupId = null) => {
    setLoadingPosts(true);
    setErrorMsg('');
    try {
      const url = groupId 
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/community/posts?skill_group_id=${groupId}`
        : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/community/posts`;
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load community feed');
      setPosts(data);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    fetchSkillGroups();
    fetchPosts(null);
  }, []);

  const handleGroupSelect = (groupId) => {
    setActiveGroup(groupId);
    fetchPosts(groupId);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setPosting(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/community/post`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newPostContent,
          skill_group_id: activeGroup
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to share post');

      setNewPostContent('');
      // Prepend newly created post
      setPosts([data.post, ...posts]);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setPosting(false);
    }
  };

  const fetchComments = async (postId) => {
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/community/comments?post_id=${postId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCommentsMap(prev => ({ ...prev, [postId]: data }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  const toggleComments = (postId) => {
    const isExpanded = !!expandedComments[postId];
    setExpandedComments(prev => ({ ...prev, [postId]: !isExpanded }));

    // If expanding, fetch comments
    if (!isExpanded) {
      fetchComments(postId);
    }
  };

  const handleCreateComment = async (e, postId) => {
    e.preventDefault();
    const commentText = newCommentText[postId] || '';
    if (!commentText.trim()) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/community/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          post_id: postId,
          comment: commentText
        })
      });
      const data = await res.json();
      if (res.ok) {
        // Clear comment box
        setNewCommentText(prev => ({ ...prev, [postId]: '' }));
        // Append to local state list
        const postComments = commentsMap[postId] || [];
        setCommentsMap(prev => ({ ...prev, [postId]: [...postComments, data.comment] }));
        // Update post comment count locally
        setPosts(posts.map(p => p.id === postId ? { ...p, comment_count: parseInt(p.comment_count) + 1 } : p));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="border-b border-white/5 pb-6">
        <span className="text-xs text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">Discussion Hub</span>
        <h1 className="text-3xl font-extrabold text-white mt-3 tracking-tight">Social Community System</h1>
        <p className="text-slate-400 text-sm mt-1">Discuss doubts, share learning accomplishments, and connect with peer groups.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Skill Forums Sidebar */}
        <div className="space-y-4 lg:col-span-1">
          <div className="glass border border-white/10 rounded-3xl p-5 bg-[#0b0f19]/60 backdrop-blur-xl">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              Skill Communities
            </h2>

            <div className="space-y-1.5">
              <button
                onClick={() => handleGroupSelect(null)}
                className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                  activeGroup === null 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  General Feed
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {groups.map((g) => (
                <button
                  key={g.id}
                  onClick={() => handleGroupSelect(g.id)}
                  className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex flex-col gap-1 cursor-pointer ${
                    activeGroup === g.id 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    {g.name}
                  </span>
                  <span className={`text-[10px] font-medium leading-relaxed block ${activeGroup === g.id ? 'text-white/70' : 'text-slate-500'}`}>
                    {g.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center/Right: Post Feed & Composition */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Post Composer Card */}
          <div className="glass border border-white/10 rounded-3xl p-5 bg-[#0b0f19]/40 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <form onSubmit={handleCreatePost} className="space-y-4">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder={
                  activeGroup 
                    ? `Have a doubt? Share it with the ${groups.find(g => g.id === activeGroup)?.name} forum...`
                    : "Share a doubt, learning milestone, or study tip with the ecosystem..."
                }
                rows={3}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600 resize-none leading-relaxed"
                required
              />

              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider pl-1">
                  Posting under:{' '}
                  <span className="text-blue-400 font-bold">
                    {activeGroup ? groups.find(g => g.id === activeGroup)?.name : 'General Feed'}
                  </span>
                </span>

                <button
                  type="submit"
                  disabled={posting || !newPostContent.trim()}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                >
                  {posting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Share Post
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Posts Timeline List */}
          {loadingPosts ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-xs text-slate-500 font-semibold">Loading discussion boards...</p>
            </div>
          ) : errorMsg ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-300 text-xs text-center">
              {errorMsg}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-white/5 rounded-3xl p-6">
              <HelpCircle className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <h3 className="text-white font-bold text-sm">No posts shared yet!</h3>
              <p className="text-xs text-slate-500 mt-1">Be the first to raise a doubt or tip in this skill group.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const isExpanded = !!expandedComments[post.id];
                const comments = commentsMap[post.id] || [];
                const loadingCm = !!loadingComments[post.id];
                const commentText = newCommentText[post.id] || '';

                return (
                  <div 
                    key={post.id}
                    className="glass border border-white/10 rounded-3xl bg-[#0b0f19]/30 backdrop-blur-md p-6 space-y-4 hover:border-white/[0.15] transition-all"
                  >
                    {/* User Metadata */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-violet-500 flex items-center justify-center text-xs font-black text-white uppercase shadow-md select-none">
                          {post.user_name?.substring(0, 2)}
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-white">{post.user_name}</span>
                          <span className="block text-[10px] text-slate-500 font-medium">
                            {new Date(post.created_at).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>

                      {post.group_name && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full">
                          {post.group_name}
                        </span>
                      )}
                    </div>

                    {/* Post Content */}
                    <p className="text-xs text-slate-200 leading-relaxed font-medium whitespace-pre-wrap">
                      {post.content}
                    </p>

                    {/* Reply Counter & Actions */}
                    <div className="flex items-center gap-4 pt-2 border-t border-white/5">
                      <button
                        onClick={() => toggleComments(post.id)}
                        className={`flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                          isExpanded ? 'text-blue-400' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{post.comment_count} Replies</span>
                      </button>
                    </div>

                    {/* Expanded Thread Drawer */}
                    {isExpanded && (
                      <div className="pt-4 border-t border-white/5 space-y-4 animate-in slide-in-from-top-3 duration-200">
                        {/* List of Replies */}
                        {loadingCm ? (
                          <div className="flex items-center gap-2 justify-center py-4">
                            <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                            <span className="text-[10px] text-slate-500 font-bold">Fetching thread replies...</span>
                          </div>
                        ) : comments.length === 0 ? (
                          <p className="text-[10px] text-slate-500 italic py-2">No replies yet. Be the first to reply!</p>
                        ) : (
                          <div className="space-y-3.5 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {comments.map((cm) => (
                              <div key={cm.id} className="p-3 bg-white/5 rounded-2xl space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-white">{cm.user_name}</span>
                                  <span className="text-[9px] text-slate-500">
                                    {new Date(cm.created_at).toLocaleDateString(undefined, {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300 leading-normal font-medium">{cm.comment}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Reply Form */}
                        <form 
                          onSubmit={(e) => handleCreateComment(e, post.id)}
                          className="flex items-center gap-2.5"
                        >
                          <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setNewCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                            placeholder="Type a helpful reply or solution..."
                            className="flex-grow px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 transition-colors placeholder:text-slate-600"
                            required
                          />
                          <button
                            type="submit"
                            disabled={!commentText.trim()}
                            className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-55 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-md cursor-pointer shrink-0"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default Community;
