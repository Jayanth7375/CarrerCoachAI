import { useState, useEffect } from 'react';
import { 
  GraduationCap, Search, Star, Clock, Filter, Award, 
  ExternalLink, Loader2, Sparkles, AlertCircle, HelpCircle 
} from 'lucide-react';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtering states
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [platform, setPlatform] = useState('');
  const [level, setLevel] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('newest');

  // Interactive notification states
  const [xpGranted, setXpGranted] = useState(false);
  const [xpReason, setXpReason] = useState('');

  const [availableSkills, setAvailableSkills] = useState([]);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/courses/skills`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setAvailableSkills(data);
        }
      } catch (err) {
        console.error("Failed to fetch available course skills:", err);
      }
    };
    fetchSkills();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (skill) queryParams.append('skill', skill);
      if (platform) queryParams.append('platform', platform);
      if (level) queryParams.append('level', level);
      if (type) queryParams.append('type', type);
      if (sort) queryParams.append('sort', sort);

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/courses?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load course catalogue');
      setCourses(data);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [skill, platform, level, type, sort]); // Refresh immediately on dropdown triggers

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleStartCourse = async (course) => {
    // Open course link immediately
    window.open(course.link, '_blank', 'noopener,noreferrer');

    // Grant +15 XP automatically via the gamification module!
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward/addXP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          xp: 15, 
          reason: `Started learning course: ${course.title}` 
        })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        // Dispatch custom global event to instantly update the Level & XP navbar indicator
        window.dispatchEvent(new Event('xpUpdated'));
        setXpReason(`Started "${course.title}" on ${course.platform}!`);
        setXpGranted(true);
        setTimeout(() => setXpGranted(false), 4000);
      }
    } catch (err) {
      console.error("Failed to reward XP for course enrolment:", err);
    }

    // Track user activity for personalized suggestions
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          action: "course_enrollment", 
          data: { courseId: course.id, title: course.title, skill: course.skill } 
        })
      });
    } catch (err) {
      console.error("Failed to track activity:", err);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSkill('');
    setPlatform('');
    setLevel('');
    setType('');
    setSort('newest');
    // Fetch with empty params
    setTimeout(() => {
      fetchCourses();
    }, 50);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in relative">
      
      {/* XP Floating Toast */}
      {xpGranted && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-500/30 p-4 rounded-2xl shadow-[0_8px_32px_rgba(16,185,129,0.3)] flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="bg-white/20 p-2 rounded-xl text-white font-black animate-bounce">🏆</div>
          <div>
            <span className="block text-white text-sm font-bold">🎉 +15 XP Claimed!</span>
            <p className="text-[11px] text-emerald-100 max-w-xs">{xpReason}</p>
          </div>
        </div>
      )}

      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <GraduationCap className="text-blue-400 w-8 h-8" /> Smart Course Portal
          </h1>
          <p className="text-slate-400">Close your professional skill gaps instantly with verified structured courses. Enrol to claim XP rewards!</p>
        </div>
        <button 
          onClick={clearFilters}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-medium rounded-xl border border-white/10 transition-colors self-start shrink-0"
        >
          Reset Catalog
        </button>
      </header>

      {/* Filter and Search Bar */}
      <div className="glass-card p-6 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search courses by keyword, topic, or platform..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.3)] shrink-0"
          >
            Find Courses
          </button>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-2">
          {/* Skill selector */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">Target Skill</span>
            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="" className="bg-[#0f172a] text-slate-300">All Skills</option>
              {availableSkills.map((s) => (
                <option key={s} value={s} className="bg-[#0f172a] text-slate-300">{s}</option>
              ))}
            </select>
          </div>

          {/* Level selector */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">Difficulty Level</span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="" className="bg-[#0f172a]">All Levels</option>
              <option value="Beginner" className="bg-[#0f172a]">Beginner</option>
              <option value="Intermediate" className="bg-[#0f172a]">Intermediate</option>
              <option value="Advanced" className="bg-[#0f172a]">Advanced</option>
            </select>
          </div>

          {/* Platform selector */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">Learning Platform</span>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="" className="bg-[#0f172a]">All Platforms</option>
              <option value="YouTube" className="bg-[#0f172a]">YouTube</option>
              <option value="Udemy" className="bg-[#0f172a]">Udemy</option>
              <option value="Coursera" className="bg-[#0f172a]">Coursera</option>
              <option value="edX" className="bg-[#0f172a]">edX</option>
            </select>
          </div>

          {/* Tuition Selector */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">Tuition Cost</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="" className="bg-[#0f172a]">All Types</option>
              <option value="free" className="bg-[#0f172a]">Free (0$)</option>
              <option value="paid" className="bg-[#0f172a]">Paid</option>
            </select>
          </div>

          {/* Sort selector */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">Sort Results By</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="newest" className="bg-[#0f172a]">Default / Newest</option>
              <option value="rating" className="bg-[#0f172a]">Top Rated ⭐</option>
              <option value="duration_short" className="bg-[#0f172a]">Shortest Duration ⏱️</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Listing */}
      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-300 text-sm animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="h-64 flex flex-col justify-center items-center text-center text-blue-400">
          <Loader2 className="w-12 h-12 animate-spin mb-4" />
          <p className="text-slate-400 text-sm font-medium animate-pulse">Filtering premium learning catalog database...</p>
        </div>
      ) : (
        <>
          {courses.length === 0 ? (
            <div className="glass-card h-64 flex flex-col justify-center items-center text-center text-slate-400 p-8">
              <GraduationCap className="w-16 h-16 mb-4 opacity-10 animate-bounce" />
              <h3 className="font-bold text-white text-lg mb-1">No Courses Found</h3>
              <p className="text-xs max-w-sm">We couldn't find matching courses for this filter. Try adjusting your tags or search keyword!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div 
                  key={course.id} 
                  className="glass-card hover:border-blue-500/40 hover:shadow-[0_8px_30px_rgba(59,130,246,0.15)] bg-gradient-to-b from-white/5 to-transparent transition-all duration-300 flex flex-col h-full group"
                >
                  <div className="flex-1 space-y-4">
                    {/* Tags */}
                    <div className="flex justify-between items-center gap-2">
                      <span className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                        {course.skill}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        course.type === 'free' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {course.type}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-white text-base leading-snug group-hover:text-blue-400 transition-colors line-clamp-2">
                      {course.title}
                    </h3>

                    {/* Metadata lines */}
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 border-t border-white/5 pt-3">
                      <div className="flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-violet-400" />
                        <span>{course.level}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-teal-400" />
                        <span>{course.duration}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Platform: <span className="font-semibold text-slate-300">{course.platform}</span></span>
                      <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-400 px-2 py-0.5 rounded-md font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {course.rating?.toFixed(1) || '4.5'}
                      </div>
                    </div>
                  </div>

                  {/* Button wrapper */}
                  <div className="mt-5 pt-3 border-t border-white/5">
                    <button
                      onClick={() => handleStartCourse(course)}
                      className="w-full py-3 bg-white/5 hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 group-hover:border-blue-500 border border-white/10 cursor-pointer"
                    >
                      Start Course <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default Courses;
