
import React, { useState } from 'react';
import { PERSONA_DATA } from '../constants';
import MinimalIcon from './MinimalIcon';
import InfoTooltip from './InfoTooltip';

interface LensSelectionScreenProps {
  activePersonaId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

import { useAppStore } from '../store';
import { Persona } from '../types';

const LensSelectionScreen: React.FC<LensSelectionScreenProps> = ({ activePersonaId, onSelect, onClose }) => {
  const store = useAppStore();
  const { customPersonas, handleAddCustomPersona, handleDeleteCustomPersona } = store;
  
  const [ritualPersona, setRitualPersona] = useState<Persona | null>(null);
  const [showWorkshop, setShowWorkshop] = useState(false);
  const [newPersona, setNewPersona] = useState<Partial<Persona>>({
    name: '',
    tagline: '',
    description: '',
    bestUsedWhen: '',
    commitment: '',
    intro_message: 'Perspective Unified.',
    first_voice_script: '',
    greetings: ['What is our focus?'],
    daily_prompt: '',
    color: '#EB5E55',
    vocal_profile: {
      pitch: 1.0,
      rate: 1.0,
      gender: 'female' as const,
      lang: 'en-US',
      keywords: ['standard']
    }
  });

  const handleSelect = (persona: Persona) => {
    setRitualPersona(persona);
    setTimeout(() => {
      onSelect(persona.id);
      onClose();
    }, 2000);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `custom-${Date.now()}`;
    const persona: Persona = {
      ...(newPersona as Persona),
      id,
      vocal_profile: {
        ...(newPersona.vocal_profile as any),
        gender: newPersona.vocal_profile?.gender || 'female'
      },
      first_voice_script: `Custom identity ${newPersona.name} active. I am here to anchor your unique intent.`
    };
    handleAddCustomPersona(persona);
    setShowWorkshop(false);
  };

  const allPersonas = [...PERSONA_DATA, ...customPersonas];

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
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300 overflow-hidden">
      <div className="absolute inset-0 bg-stone-dark/95 backdrop-blur-2xl" onClick={onClose}></div>
      
      <div className="relative w-full max-w-5xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-secondary-sage/20 overflow-hidden flex flex-col animate-in zoom-in-95 duration-500 h-[85vh] sm:h-auto max-h-[90vh]">
        <header className="p-8 sm:p-12 border-b border-secondary-sage/10 flex items-center justify-between shrink-0">
           <div className="space-y-2">
              <div className="flex items-center gap-4">
                 <h2 className="text-xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Architectural Lens</h2>
                 <InfoTooltip content="Architectural Lenses are Identity Perspective Protocols. They are fully interchangeable at any time. Selecting a different lens recalibrates your guidance logic, AI coach feedback, and scoring weights across the entire app—allowing you to shift your psychological frame from structural integrity (Architect) to temporal evolution (Visionary)." />
              </div>
              <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em]">Identity Perspective Protocol</p>
           </div>
           <button onClick={onClose} className="p-4 sm:p-5 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/40 hover:text-accent-coral transition-all">
              <MinimalIcon icon="close" size={20} />
           </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-12 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-10">
            {allPersonas.map((persona) => {
              const isActive = activePersonaId === persona.id;
              const isCustom = persona.id.startsWith('custom-');
              return (
                <div key={persona.id} className="relative group/card">
                  <button
                    onClick={() => handleSelect(persona)}
                    className={`relative flex flex-col p-8 sm:p-10 rounded-[48px] border-2 transition-all duration-500 group text-left h-full w-full cursor-pointer
                      ${isActive 
                        ? 'bg-primary-sage dark:bg-white/5 shadow-2xl border-accent-sage' 
                        : 'bg-white dark:bg-stone-dark border-transparent hover:border-secondary-sage/40'
                      }`}
                    style={isActive ? { borderColor: persona.color } : {}}
                  >
                    <div className="mb-8 flex items-center justify-between">
                       <div 
                         className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-lg"
                         style={{ backgroundColor: `${persona.color}20`, color: persona.color }}
                       >
                         <MinimalIcon icon={persona.id.includes('architect') ? 'suit' : persona.id.includes('visionary') ? 'futureself' : 'spiritual'} size={28} color="inherit" />
                       </div>
                       {isActive && (
                         <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                            <span className="text-[7px] font-black text-emerald-500 uppercase tracking-widest">Active Lens</span>
                         </div>
                       )}
                    </div>

                    <div className="flex-1 space-y-4 sm:space-y-6">
                      <div>
                        <h3 className="text-lg sm:text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{persona.name}</h3>
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] opacity-40 mt-1" style={{ color: persona.color }}>{persona.tagline}</p>
                      </div>

                      <p className="text-xs sm:text-sm text-text-sage/70 dark:text-stone-light/60 font-medium leading-relaxed italic border-l-2 pl-4" style={{ borderColor: `${persona.color}40` }}>
                        "{persona.description}"
                      </p>

                      <div className="pt-6 border-t border-secondary-sage/10 space-y-4">
                         <div className="space-y-1">
                            <p className="text-[8px] font-black uppercase tracking-widest opacity-30">Best Used When:</p>
                            <p className="text-[10px] font-bold text-text-sage/60 dark:text-stone-light/40 leading-relaxed">
                                {persona.bestUsedWhen}
                            </p>
                         </div>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                      <div 
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center transition-all duration-700
                          ${isActive ? 'bg-emerald-500 border-emerald-500 shadow-lg' : 'border-secondary-sage/30 opacity-20 group-hover:opacity-100'}
                        `}
                        style={isActive ? { backgroundColor: persona.color, borderColor: persona.color } : {}}
                      >
                         <MinimalIcon icon="check" size={16} color="text-white" />
                      </div>
                    </div>
                  </button>
                  {isCustom && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteCustomPersona(persona.id); }}
                      className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover/card:opacity-100 transition-opacity shadow-lg"
                    >
                      <MinimalIcon icon="close" size={12} />
                    </button>
                  )}
                </div>
              );
            })}

            {/* Persona Workshop Tile */}
            <button
              onClick={() => setShowWorkshop(true)}
              className="flex flex-col items-center justify-center p-12 rounded-[48px] border-4 border-dashed border-secondary-sage/20 bg-stone-50 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 hover:border-accent-gold transition-all group min-h-[400px]"
            >
               <div className="w-20 h-20 rounded-full bg-accent-gold/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <span className="text-4xl text-accent-gold">+</span>
               </div>
               <h3 className="text-lg font-header font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-widest">Persona Workshop</h3>
               <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em] mt-4">Draft Your Own Identity Lens</p>
            </button>
          </div>
        </div>

        {showWorkshop && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-stone-dark/95 backdrop-blur-md" onClick={() => setShowWorkshop(false)}></div>
             <form onSubmit={handleCreate} className="relative w-full max-w-2xl bg-white dark:bg-stone-dark rounded-[48px] p-10 sm:p-16 border border-accent-gold/20 shadow-2xl space-y-10 animate-in zoom-in-95 duration-500 overflow-y-auto max-h-full no-scrollbar">
                <header className="space-y-2">
                   <h3 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Draft Identity Lens</h3>
                   <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.4em]">Customize Your Command Perspective</p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <label className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">Identity Name</label>
                      <input 
                        required value={newPersona.name} onChange={e => setNewPersona({...newPersona, name: e.target.value})} 
                        className="w-full bg-primary-sage/30 dark:bg-white/5 border border-secondary-sage/30 rounded-3xl p-6 text-sm font-bold text-text-sage dark:text-stone-light" 
                        placeholder="The Sovereign..." 
                      />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">Vocal Color</label>
                      <input 
                        type="color" value={newPersona.color} onChange={e => setNewPersona({...newPersona, color: e.target.value})} 
                        className="w-full h-20 bg-transparent rounded-3xl cursor-pointer" 
                      />
                   </div>
                </div>

                <div className="space-y-4">
                   <label className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">Identity Tagline</label>
                   <input 
                      required value={newPersona.tagline} onChange={e => setNewPersona({...newPersona, tagline: e.target.value})} 
                      className="w-full bg-primary-sage/30 dark:bg-white/5 border border-secondary-sage/30 rounded-3xl p-6 text-sm font-bold text-text-sage dark:text-stone-light" 
                      placeholder="Conquer the Horizon..." 
                   />
                </div>

                <div className="space-y-4">
                   <label className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">Daily Anchor Prompt</label>
                   <textarea 
                      required value={newPersona.daily_prompt} onChange={e => setNewPersona({...newPersona, daily_prompt: e.target.value})} 
                      className="w-full bg-primary-sage/30 dark:bg-white/5 border border-secondary-sage/30 rounded-3xl p-6 text-sm font-bold text-text-sage dark:text-stone-light min-h-[100px]" 
                      placeholder="What sovereign action will you take today?" 
                   />
                </div>

                <div className="space-y-4">
                   <label className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">Contextual Focus (Description)</label>
                   <textarea 
                      required value={newPersona.description} onChange={e => setNewPersona({...newPersona, description: e.target.value})} 
                      className="w-full bg-primary-sage/30 dark:bg-white/5 border border-secondary-sage/30 rounded-3xl p-6 text-sm font-bold text-text-sage dark:text-stone-light min-h-[100px]" 
                      placeholder="This lens focuses on..." 
                   />
                </div>

                <div className="flex gap-4 pt-6">
                   <button type="button" onClick={() => setShowWorkshop(false)} className="flex-1 py-8 border border-secondary-sage/40 dark:border-white/10 rounded-[32px] text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40">Abort Draft</button>
                   <button type="submit" className="flex-[2] py-8 bg-accent-gold text-white rounded-[32px] text-[11px] font-black uppercase tracking-[0.4em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all">Establish Identity</button>
                </div>
             </form>
          </div>
        )}

        <footer className="p-8 bg-primary-sage/30 dark:bg-black/20 text-center border-t border-secondary-sage/10 shrink-0">
           <p className="text-[9px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.4em] max-w-2xl mx-auto leading-relaxed">
             Architectural Lenses are fully interchangeable Identity Perspective Protocols. Switching a lens recalibrates your guidance logic, AI coach feedback, and scoring weights across the entire system.
           </p>
        </footer>
      </div>
    </div>
  );
};

export default LensSelectionScreen;
