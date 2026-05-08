import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  ArrowLeft, Clock, AlertCircle, ListTodo, CheckCircle2, Circle
} from 'lucide-react';

const Calendar = () => {
  const [plans, setPlans] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Calendar Navigation state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const token = localStorage.getItem('token');

  const fetchPlannerData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/planner`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setPlans(data.studyPlans || []);
        setDeadlines(data.deadlines || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlannerData();
  }, []);

  // Helper to calculate days in month grid
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday, 6 = Saturday
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const daysGrid = [];

  // Add leading dates from previous month
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    daysGrid.push({
      day: prevMonthTotalDays - i,
      date: new Date(year, month - 1, prevMonthTotalDays - i),
      isCurrentMonth: false
    });
  }

  // Add current month dates
  for (let d = 1; d <= totalDays; d++) {
    daysGrid.push({
      day: d,
      date: new Date(year, month, d),
      isCurrentMonth: true
    });
  }

  // Add trailing dates from next month to fill grid (multiple of 7)
  const remainingCells = 42 - daysGrid.length;
  for (let d = 1; d <= remainingCells; d++) {
    daysGrid.push({
      day: d,
      date: new Date(year, month + 1, d),
      isCurrentMonth: false
    });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Helper to check if dates match
  const isSameDate = (d1, d2) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  // Helper to find plans/deadlines for a specific date
  const getItemsForDate = (date) => {
    const dayPlans = plans.filter(p => {
      const start = new Date(p.start_date);
      const end = new Date(p.end_date);
      // Strip time
      start.setHours(0,0,0,0);
      end.setHours(23,59,59,999);
      return date >= start && date <= end;
    });

    const dayDeadlines = deadlines.filter(d => {
      const due = new Date(d.due_date);
      return isSameDate(due, date);
    });

    return { dayPlans, dayDeadlines };
  };

  // Select items for the selected day
  const selectedDayItems = getItemsForDate(selectedDate);
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-500">
      
      {/* Page Header */}
      <div className="flex items-center gap-4 border-b border-white/5 pb-6">
        <Link 
          to="/planner" 
          className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-blue-500/40 text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <span className="text-xs text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-3 py-1.5 rounded-full">Visual Grid</span>
          <h1 className="text-3xl font-extrabold text-white mt-3 tracking-tight">Interactive Study Calendar</h1>
          <p className="text-slate-400 text-sm mt-1">Get a complete bird's-eye view of your learning tracks, lessons, and deadline metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Calendar Grid Column */}
        <div className="lg:col-span-2 glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/50 backdrop-blur-xl space-y-6">
          
          {/* Month Navigator Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <CalendarIcon className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">{monthName} {year}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handlePrevMonth}
                className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-500/20 text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setCurrentDate(new Date())}
                className="px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-500/20 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                Today
              </button>
              <button 
                onClick={handleNextMonth}
                className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-blue-500/20 text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-7 gap-2.5 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <span key={d} className="text-[10px] text-slate-500 font-bold uppercase tracking-widest py-1">{d}</span>
            ))}

            {daysGrid.map((cell, idx) => {
              const { dayPlans, dayDeadlines } = getItemsForDate(cell.date);
              const hasPlans = dayPlans.length > 0;
              const hasDeadlines = dayDeadlines.length > 0;
              const isSelected = isSameDate(cell.date, selectedDate);
              const isToday = isSameDate(cell.date, new Date());

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDate(cell.date)}
                  className={`aspect-square p-2 border rounded-2xl flex flex-col justify-between items-center transition-all cursor-pointer relative ${
                    cell.isCurrentMonth ? 'text-white' : 'text-slate-600 opacity-30'
                  } ${
                    isSelected 
                      ? 'bg-blue-600/20 border-blue-500 shadow-md scale-105' 
                      : 'bg-white/[0.02] border-white/5 hover:bg-white/5 hover:border-white/10'
                  } ${
                    isToday ? 'border-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.15)]' : ''
                  }`}
                >
                  <span className={`text-xs font-bold ${
                    isToday ? 'bg-violet-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]' : ''
                  }`}>
                    {cell.day}
                  </span>

                  {/* Marker indicators for events */}
                  <div className="flex gap-1 justify-center mt-1">
                    {hasPlans && (
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_5px_rgba(96,165,250,0.5)]"></span>
                    )}
                    {hasDeadlines && (
                      <span className="w-1.5 h-1.5 bg-rose-400 rounded-full shadow-[0_0_5px_rgba(248,113,113,0.5)]"></span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Selected Date Details Column */}
        <div className="glass border border-white/10 rounded-3xl p-6 bg-[#0b0f19]/50 backdrop-blur-xl space-y-6">
          <div className="border-b border-white/5 pb-4">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Scheduled Target</span>
            <h2 className="text-lg font-bold text-white mt-1">
              {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
          </div>

          {/* Plans Section */}
          <div className="space-y-4">
            <h3 className="text-xs text-blue-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <ListTodo className="w-4 h-4" />
              Plans Due ({selectedDayItems.dayPlans.length})
            </h3>

            {selectedDayItems.dayPlans.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2 pl-1">No study tasks active on this day.</p>
            ) : (
              <div className="space-y-2.5">
                {selectedDayItems.dayPlans.map(p => (
                  <div key={p.id} className="p-3.5 bg-white/5 border border-white/5 rounded-xl flex items-start gap-3">
                    <div className="mt-0.5 text-slate-500 shrink-0">
                      {p.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                    <div className="space-y-0.5 overflow-hidden">
                      <span className={`block text-xs font-bold leading-relaxed ${p.completed ? 'line-through text-slate-500' : 'text-white'}`}>{p.title}</span>
                      {p.description && (
                        <p className={`text-[11px] leading-normal truncate ${p.completed ? 'text-slate-600' : 'text-slate-400'}`}>{p.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Deadlines Section */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs text-rose-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              Deadlines Due ({selectedDayItems.dayDeadlines.length})
            </h3>

            {selectedDayItems.dayDeadlines.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2 pl-1">No exam deadlines on this day.</p>
            ) : (
              <div className="space-y-2.5">
                {selectedDayItems.dayDeadlines.map(d => (
                  <div key={d.id} className="p-3.5 bg-rose-500/5 border border-rose-500/10 rounded-xl flex items-start gap-3">
                    <div className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-0.5 overflow-hidden">
                      <span className="block text-xs font-bold text-white leading-relaxed truncate">{d.title}</span>
                      <span className="block text-[10px] font-semibold text-rose-400">
                        {new Date(d.due_date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default Calendar;
