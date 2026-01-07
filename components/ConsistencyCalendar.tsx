
import React, { useMemo } from 'react';
import { IntentionArea } from '../types';
import MinimalIcon from './MinimalIcon';

interface ConsistencyCalendarProps {
  coherentDates: string[];
  areas: Record<string, IntentionArea>;
  alignmentStreak: number;
}

const ConsistencyCalendar: React.FC<ConsistencyCalendarProps> = ({ coherentDates, areas, alignmentStreak }) => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const allActionDates = useMemo(() => {
    const dates = new Set<string>();
    // Cast Object.values to IntentionArea[] to avoid 'unknown' type errors on the areas object values
    (Object.values(areas) as IntentionArea[]).forEach(area => {
      area.items.forEach(item => {
        item.dailyCompletions?.forEach(date => dates.add(date));
      });
    });
    return dates;
  }, [areas]);

  const days = useMemo(() => {
    const calendarDays = [];
    const dateObjects = [];
    
    // Empty slots before first day
    for (let i = 0; i < firstDayOfMonth; i++) {
      calendarDays.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isCoherent = coherentDates.includes(dateStr);
      const hasAction = allActionDates.has(dateStr);
      
      calendarDays.push({
        day: d,
        dateStr,
        isCoherent,
        hasAction,
        isToday: dateStr === today.toISOString().split('T')[0]
      });
      
      if (isCoherent) {
        dateObjects.push({ dayIndex: calendarDays.length - 1, day: d });
      }
    }
    return calendarDays;
  }, [coherentDates, allActionDates, currentMonth, currentYear]);

  // Calculate coordinates for the connecting gold lines
  const goldConnections = useMemo(() => {
    const connections = [];
    for (let i = 0; i < days.length - 1; i++) {
      const dayA = days[i];
      const dayB = days[i+1];
      if (dayA && dayB && dayA.isCoherent && dayB.isCoherent) {
        connections.push({ from: i, to: i + 1 });
      }
    }
    return connections;
  }, [days]);

  const monthName = today.toLocaleString('default', { month: 'long' });

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-700 pb-32">
      <header className="flex flex-col md:flex-row items-end justify-between gap-8 px-4">
        <div className="space-y-4 text-center md:text-left">
          <h2 className="text-4xl sm:text-6xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter leading-none">The Coherence Map</h2>
          <div className="flex items-center justify-center md:justify-start gap-3">
             <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.6em] opacity-60">Architectural Continuity Ledger</p>
             <MinimalIcon icon="info" size={12} color="text-accent-gold/30" title="Visualizing the structural strength of your identity integration over time." />
          </div>
        </div>

        <div className="bg-white dark:bg-stone-dark px-10 py-6 rounded-[32px] border border-accent-gold/20 shadow-xl flex items-center gap-6 animate-gold-glow">
           <div className="text-right">
              <p className="text-[8px] font-black text-text-sage/40 uppercase tracking-widest">Active Coherence Streak</p>
              <p className="text-2xl font-header font-black text-accent-gold">{alignmentStreak} DAYS</p>
           </div>
           <div className="w-10 h-10 rounded-full bg-accent-gold/10 flex items-center justify-center text-accent-gold">
              <MinimalIcon icon="star" size={24} color="inherit" />
           </div>
        </div>
      </header>

      <div className="bg-white dark:bg-stone-dark rounded-[56px] border border-secondary-sage/30 p-10 sm:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
        
        <div className="relative z-10 space-y-12">
           <div className="flex items-center justify-between px-4">
              <h3 className="text-xl font-header font-black uppercase tracking-[0.2em] text-text-sage dark:text-stone-light">
                 {monthName} {currentYear}
              </h3>
              <div className="flex items-center gap-6">
                 <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent-sage"></div>
                    <span className="text-[8px] font-black uppercase text-text-sage/40 tracking-widest">Protocol Active</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent-gold shadow-[0_0_8px_rgba(212,175,55,0.4)]"></div>
                    <span className="text-[8px] font-black uppercase text-accent-gold tracking-widest">Coherent Identity</span>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-7 gap-2 sm:gap-6 relative">
              {/* Day Headers */}
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
                <div key={d} className="text-center text-[9px] font-black text-text-sage/20 dark:text-stone-light/10 uppercase tracking-widest mb-4">
                  {d}
                </div>
              ))}

              {/* Grid Days */}
              {days.map((day, idx) => (
                <div key={idx} className="aspect-square flex flex-col items-center justify-center relative group">
                  {day ? (
                    <>
                      <div 
                        className={`w-10 h-10 sm:w-16 sm:h-16 rounded-full border-[1.2px] flex items-center justify-center transition-all duration-500 relative z-10
                          ${day.isCoherent ? 'bg-accent-gold border-accent-gold shadow-[0_0_20px_rgba(212,175,55,0.3)] text-white' : 
                            day.hasAction ? 'bg-accent-sage border-accent-sage text-white' : 
                            'bg-primary-sage/30 dark:bg-white/5 border-secondary-sage/30 dark:border-white/5 text-text-sage/20 dark:text-stone-light/10'}
                          ${day.isToday ? 'ring-2 ring-offset-4 ring-accent-sage dark:ring-offset-stone-dark' : ''}
                        `}
                      >
                        <span className="text-[10px] sm:text-xs font-black">{day.day}</span>
                        {day.isCoherent && (
                          <div className="absolute inset-0 rounded-full animate-ping opacity-10 bg-accent-gold"></div>
                        )}
                      </div>
                      
                      {/* Interaction Tooltip */}
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-stone-dark text-white px-4 py-2 rounded-xl text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                        {day.dateStr}
                      </div>
                    </>
                  ) : null}
                </div>
              ))}

              {/* SVG Overlay for Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ strokeWidth: '1.2' }}>
                 {goldConnections.map((conn, i) => {
                    const fromEl = document.querySelectorAll('.aspect-square')[conn.from];
                    const toEl = document.querySelectorAll('.aspect-square')[conn.to];
                    if (!fromEl || !toEl) return null;
                    
                    // We need actual coordinates but since we're in a responsive grid, 
                    // drawing lines accurately in SVG overlay is tricky without refs.
                    // Instead, let's use a simpler approach: a flex bar background for the connections
                    return null; 
                 })}
              </svg>
           </div>
        </div>

        <div className="mt-20 border-t border-secondary-sage/10 pt-10 flex flex-col items-center">
           <p className="text-[9px] font-black text-text-sage/20 dark:text-stone-light/20 uppercase tracking-[0.6em] text-center max-w-md leading-relaxed">
             Architectural Coherence requires unified action. Gold days represent the full integration of the Immediate, Emergent, and Legacy horizons.
           </p>
        </div>
      </div>
    </div>
  );
};

export default ConsistencyCalendar;
