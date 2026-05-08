import { useState, useEffect } from 'react';
import { cn } from "@/lib/utils";
import { ExternalLink, Star, Sparkles, Award, Clock } from 'lucide-react';

/**
 * Inline courses component inside each step card of the learning roadmap
 */
const StepCourses = ({ skill }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [xpGranted, setXpGranted] = useState(false);

  useEffect(() => {
    if (!skill) return;
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/courses?skill=${encodeURIComponent(skill)}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => {
        // limit to 2 matching courses
        setCourses(data.slice(0, 2));
      })
      .catch(err => console.error("Failed to load step courses inside timeline:", err))
      .finally(() => setLoading(false));
  }, [skill]);

  const handleStart = async (course) => {
    window.open(course.link, '_blank', 'noopener,noreferrer');
    
    // XP rewarding gamification
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward/addXP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ xp: 15, reason: `Roadmap Step: Enrolled in ${course.title}` })
      });
      if (res.ok) {
        window.dispatchEvent(new Event('xpUpdated'));
        setXpGranted(true);
        setTimeout(() => setXpGranted(false), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!skill || courses.length === 0) return null;

  return (
    <div className="mt-4 border-t border-white/5 pt-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Recommended Learnings ({skill})
        </span>
        {xpGranted && (
          <span className="text-[10px] text-emerald-400 font-bold animate-pulse">🎉 +15 XP Claimed!</span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {courses.map(course => (
          <div key={course.id} className="bg-black/30 border border-white/5 p-3 rounded-xl flex flex-col justify-between hover:border-blue-500/20 transition-all">
            <div>
              <div className="flex justify-between items-start gap-1">
                <span className="text-[9px] font-black text-slate-500 uppercase">{course.platform}</span>
                <div className="flex items-center gap-0.5 text-[9px] text-yellow-400 font-bold">
                  <Star className="w-3 h-3 fill-current" />
                  {course.rating?.toFixed(1) || '4.5'}
                </div>
              </div>
              <h4 className="text-xs font-bold text-white/90 line-clamp-1 mt-1">{course.title}</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Duration: {course.duration} • <span className="text-blue-400 font-semibold">{course.level}</span></p>
            </div>
            <button
              onClick={() => handleStart(course)}
              className="mt-2.5 py-1.5 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 rounded-lg text-[10px] text-blue-400 hover:text-white font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              Start Course <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Modern Glassmorphism Timeline
 */
export const TimelineComponent = ({ events = [] }) => {
  if (!events || events.length === 0) return null;

  // Identify core skill based on title or resources
  const getSkillFromEvent = (event) => {
    const text = `${event.title} ${event.description} ${(event.resources || []).join(' ')}`.toLowerCase();
    if (text.includes('python')) return 'Python';
    if (text.includes('sql') || text.toLowerCase().includes('database')) return 'SQL';
    if (text.includes('react') || text.includes('frontend') || text.includes('component')) return 'React';
    if (text.includes('node') || text.includes('express') || text.includes('backend') || text.includes('api')) return 'Node.js';
    if (text.includes('git') || text.includes('github')) return 'Git';
    if (text.includes('machine learning') || text.includes('ai') || text.includes('deep learning')) return 'Machine Learning';
    if (text.includes('cyber') || text.includes('security')) return 'Cybersecurity';
    return null;
  };

  return (
    <div id="roadmap-timeline" className="relative max-w-3xl mx-auto py-8 px-4 w-full">
      {/* Vertical line */}
      <div className="absolute left-[26px] top-8 h-[calc(100%-40px)] w-[2px] bg-gradient-to-b from-blue-400/60 to-purple-500/60" />

      <div className="space-y-12">
        {events.map((event, idx) => {
          const associatedSkill = getSkillFromEvent(event);

          return (
            <div key={idx} className="relative flex gap-6 items-start animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
              {/* Timeline node */}
              <div className="relative z-10 mt-1">
                <div
                  className={cn(
                    "h-5 w-5 rounded-full border-2 border-[#0f172a] dark:border-neutral-800",
                    "bg-gradient-to-r from-blue-400 to-purple-500",
                    "shadow-[0_0_12px_rgba(59,130,246,0.6)]",
                    "transition-transform duration-200 hover:scale-110",
                    "flex items-center justify-center"
                  )}
                />
              </div>

              {/* Content Card */}
              <div
                className={cn(
                  "flex-1 rounded-2xl p-6 backdrop-blur-xl",
                  "bg-white/5 dark:bg-white/5",
                  "border border-gray-200/50 dark:border-white/10",
                  "shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)]",
                  "hover:shadow-[0_10px_36px_rgba(0,0,0,0.15)] transition-all duration-300"
                )}
              >
                <div className="flex flex-col mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-blue-400">
                    Step {event.step_number || idx + 1}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-white">
                    {event.title}
                  </h3>
                </div>
                
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {event.description}
                </p>

                {event.resources && event.resources.length > 0 && (
                  <div className="mt-4 bg-black/20 rounded-lg p-4 border border-white/5">
                    <p className="text-xs text-slate-400 uppercase font-semibold mb-2 tracking-wider">Resources & Focus</p>
                    <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5">
                      {event.resources.map((res, rIdx) => (
                        <li key={rIdx} className="pl-1">{res}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Direct Dynamic Course Seeding inside Roadmap Step */}
                <StepCourses skill={associatedSkill} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
