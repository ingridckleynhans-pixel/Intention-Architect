
import React, { useState } from 'react';
import { PERSONA_DATA } from '../constants';
import MinimalIcon from './MinimalIcon';

interface LensSelectionScreenProps {
  activePersonaId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

const LensSelectionScreen: React.FC<LensSelectionScreenProps> = ({ activePersonaId, onSelect, onClose }) => {
  const [ritualPersona, setRitualPersona] = useState<typeof PERSONA_DATA[0] | null>(null);

  const handleSelect = (persona: typeof PERSONA_DATA[0]) => {
    setRitualPersona(persona);
    setTimeout(() => {
      onSelect(persona.id);
      onClose();
    }, 2000);
  };

  if (ritualPersona) {
    return (
      <div 
        className="fixed inset-0 z-[2000] flex items-center justify-center animate-in fade-in duration-[1500ms]"
        style={{ backgroundColor: ritualPersona.color }}
      >
        <div className="text-center space-y-8 p-10 animate-in zoom-in-95 slide-in-from-bottom-10 duration-1000">
           <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto shadow-2xl border border-white/30">
              <MinimalIcon 
                icon={ritualPersona.id === 'architect' ? 'suit' : ritualPersona.id === 'visionary' ? 'futureself' : 'spiritual'} 
                size={48} 
                color="text-white" 
              />
           </div>
           <div className="space-y-4">
              <h2 className="text-4xl sm:text-7xl font-header font-black text-white uppercase tracking-tighter leading-none">
                {ritualPersona.intro_message}
              </h2>
              <p className="text-white/60 font-black uppercase tracking-[0.5em] text-xs sm:text-sm">
                Identity PERSPECTIVE Integrated
              </p>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-stone-dark/95 backdrop-blur-2xl" onClick={onClose}></div>
      
      <div className="relative w-full max-w-5xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-secondary-sage/20 overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
        <header className="p-10 sm:p-16 border-b border-secondary-sage/10 flex items-center justify-between">
           <div className="space-y-2">
              <h2 className="text-2xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Architectural Lens</h2>
              <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em]">Identity Perspective Protocol</p>
           </div>
           <button onClick={onClose} className="p-5 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/40 hover:text-accent-coral transition-all">
              <MinimalIcon icon="close" size={24} />
           </button>
        </header>

        <div className="flex-1 overflow-y-auto p-10 sm:p-16 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {PERSONA_DATA.map((persona) => {
              const isActive = activePersonaId === persona.id;
              return (
                <button
                  key={persona.id}
                  onClick={() => handleSelect(persona)}
                  className={`relative flex flex-col p-10 rounded-[48px] border-2 transition-all duration-500 group text-left h-full
                    ${isActive 
                      ? 'bg-primary-sage dark:bg-white/5 shadow-2xl scale-[1.02]' 
                      : 'bg-white dark:bg-stone-dark hover:border-accent-sage/30'
                    }`}
                  style={{ borderColor: isActive ? persona.color : 'transparent' }}
                >
                  <div className="mb-10 flex items-center justify-between">
                     <div 
                       className="w-16 h-16 rounded-3xl flex items-center justify-center shadow-lg"
                       style={{ backgroundColor: `${persona.color}20`, color: persona.color }}
                     >
                       <MinimalIcon icon={persona.id === 'architect' ? 'suit' : persona.id === 'visionary' ? 'futureself' : 'spiritual'} size={32} color="inherit" />
                     </div>
                     {isActive && (
                       <div className="px-4 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                          <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Active Lens</span>
                       </div>
                     )}
                  </div>

                  <div className="flex-1 space-y-6">
                    <div>
                      <h3 className="text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{persona.name}</h3>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-1" style={{ color: persona.color }}>{persona.tagline}</p>
                    </div>

                    <p className="text-sm text-text-sage/70 dark:text-stone-light/60 font-medium leading-relaxed italic border-l-2 pl-4" style={{ borderColor: `${persona.color}40` }}>
                      "{persona.description}"
                    </p>

                    <div className="pt-6 border-t border-secondary-sage/10 space-y-4">
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest opacity-30">Best Used When:</p>
                          <p className="text-[11px] font-bold text-text-sage/60 dark:text-stone-light/40 leading-relaxed">
                              {persona.bestUsedWhen}
                          </p>
                       </div>
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-accent-gold">The Commitment:</p>
                          <p className="text-[11px] font-bold text-text-sage dark:text-stone-light/90 italic leading-relaxed">
                              "{persona.commitment}"
                          </p>
                       </div>
                    </div>
                  </div>

                  <div className="mt-12 flex justify-end">
                    <div 
                      className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-700
                        ${isActive ? 'bg-emerald-500 border-emerald-500 shadow-lg' : 'border-secondary-sage/30 opacity-20 group-hover:opacity-100'}
                      `}
                      style={isActive ? { backgroundColor: persona.color, borderColor: persona.color } : {}}
                    >
                       <MinimalIcon icon="check" size={18} color="text-white" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="p-10 bg-primary-sage/30 dark:bg-black/20 text-center border-t border-secondary-sage/10">
           <p className="text-[9px] font-bold text-text-sage/30 uppercase tracking-[0.6em]">Switching lenses updates your daily reflection and visual frequency without impacting your architectural data.</p>
        </footer>
      </div>
    </div>
  );
};

export default LensSelectionScreen;
