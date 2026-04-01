
import React, { useState, useMemo } from 'react';
import { ArchitectureLog, AppState, IntentionArea, CategoryId, MetricGauge, PhysicalActivity } from '../types';
import { EMOTION_DICTIONARY } from '../constants';
import MinimalIcon from './MinimalIcon';
import InfoTooltip from './InfoTooltip';

interface ArchitectureLogProps {
  state: AppState;
  onSave: (log: Omit<ArchitectureLog, 'id' | 'coherenceScore' | 'sentimentScore' | 'userId'>, completedDailyIds: string[], gratitudeContent?: string) => void;
  isSaving: boolean;
}

type AugmentedMetricGauge = MetricGauge & { entityName: string; entityType: string };

const VAGAL_SENSATIONS = [
  { term: 'Safe', state: 'ventral' },
  { term: 'Connected', state: 'ventral' },
  { term: 'Calm', state: 'ventral' },
  { term: 'Curious', state: 'ventral' },
  { term: 'Grounded', state: 'ventral' },
  { term: 'Anxious', state: 'sympathetic' },
  { term: 'Restless', state: 'sympathetic' },
  { term: 'Frustrated', state: 'sympathetic' },
  { term: 'Overwhelmed', state: 'sympathetic' },
  { term: 'On Edge', state: 'sympathetic' },
  { term: 'Numb', state: 'dorsal' },
  { term: 'Disconnected', state: 'dorsal' },
  { term: 'Exhausted', state: 'dorsal' },
  { term: 'Hopeless', state: 'dorsal' },
  { term: 'Shut Down', state: 'dorsal' },
];

const ArchitectureLogForm: React.FC<ArchitectureLogProps> = ({ state, onSave, isSaving }) => {
  const today = new Date().toISOString().split('T')[0];

  const dailyIntentions = useMemo(() => {
    const areas = Object.values(state.areas) as IntentionArea[];
    return areas.flatMap(a =>
      a.items.filter(i => i.goalDate === 'Daily').map(i => ({
        ...i,
        areaTitle: a.title,
        areaIcon: a.icon
      }))
    ).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [state.areas]);

  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    dailyIntentions.filter(i => i.dailyCompletions?.includes(today)).map(i => i.id)
  );

  const [physicalActivities, setPhysicalActivities] = useState<PhysicalActivity[]>([]);
  const [showAtlas, setShowAtlas] = useState(false);
  const [atlasSearch, setAtlasSearch] = useState('');

  const [fieroMessage, setFieroMessage] = useState<string | null>(null);
  const [gratitudeSeed, setGratitudeSeed] = useState('');
  const [isRegulating, setIsRegulating] = useState(false);

  const [formData, setFormData] = useState({
    date: today,
    wakeUpTime: '06:00',
    meditationMinutes: 0,
    financials: { investmentContribution: 0, debtReduction: 0, currentBalance: 0 },
    business: { attorneyCount: 0, activeClients: 0, feeCollectionRate: 0 },
    emotionalState: { intended: '', actual: '', intensity: 5, vagalState: 'ventral' as const },
    brainDump: ''
  });

  const toggleIntention = (id: string) => {
    setCompletedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof typeof prev] as any),
          [child]: child === 'intensity' ? parseInt(value) : (isNaN(parseFloat(value)) ? value : parseFloat(value))
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: isNaN(parseFloat(value)) ? value : parseFloat(value) }));
    }
  };

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  const handleDragStart = (id: string) => {
    setDraggedItemId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (draggedItemId === targetId) return;
    
    const itemsIds = dailyIntentions.map(i => i.id);
    const draggedIdx = itemsIds.indexOf(draggedItemId!);
    const targetIdx = itemsIds.indexOf(targetId);
    
    if (draggedIdx === -1 || targetIdx === -1) return;
    
    const nextIds = [...itemsIds];
    nextIds.splice(draggedIdx, 1);
    nextIds.splice(targetIdx, 0, draggedItemId!);
    
    if (typeof (state as any).handleReorderIntentions === 'function') {
        (state as any).handleReorderIntentions(nextIds);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, physicalActivities }, completedIds, gratitudeSeed);
  };

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) =>
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

  const renderCurrentFeelingTags = () => {
    if (!formData.emotionalState.actual) return null;
    return formData.emotionalState.actual.split(',').map((f, i) => {
      const trimmed = f.trim();
      const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
      const def = EMOTION_DICTIONARY[capitalized] || EMOTION_DICTIONARY[trimmed] || 'Current vibrational state.';
      return (
        <span key={i} title={def} className="px-4 py-1.5 bg-accent-sage/10 text-accent-sage rounded-full text-[10px] font-black uppercase tracking-widest border border-accent-sage/20 cursor-help transition-all hover:bg-accent-sage hover:text-white">
          {trimmed}
        </span>
      );
    });
  };

  return (
    <div className="bg-white dark:bg-stone-dark rounded-[56px] p-8 sm:p-14 border-2 border-secondary-sage/40 shadow-2xl animate-in zoom-in-95 duration-500 max-w-6xl mx-auto relative overflow-hidden">
      <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>

      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
          <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-sage/10 h-[85vh] flex flex-col animate-in zoom-in-95">
            <header className="p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em]">Emotional Atlas</h3>
              <input type="text" placeholder="SEARCH..." value={atlasSearch} onChange={(e) => setAtlasSearch(e.target.value)} className="bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-6 py-2 text-[10px] outline-none" />
              <button onClick={() => setShowAtlas(false)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={20} /></button>
            </header>
            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar grid grid-cols-2 md:grid-cols-4 gap-3">
              {atlasEmotions.map(([name, definition]) => (
                <button key={name} title={definition} onClick={() => {
                  const currentActual = formData.emotionalState.actual;
                  const next = currentActual ? `${currentActual}, ${name}` : name;
                  setFormData(prev => ({ ...prev, emotionalState: { ...prev.emotionalState, actual: next } }));
                  setShowAtlas(false);
                }} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage text-left text-[10px] font-black uppercase tracking-widest">{name}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      <header className="text-center mb-16 relative z-10">
        <h2 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Master Audit HUD</h2>
        <p className="text-[10px] font-bold text-accent-sage uppercase tracking-widest mt-2">Daily Trajectory Calibration Protocol</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <section className="space-y-8">
            <div className="flex items-center space-x-4 ml-2">
              <div className="w-1.5 h-10 bg-brand-slate rounded-full"></div>
              <div className="flex items-center gap-4">
                <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Protocol Adherence</h3>
                <InfoTooltip content="Check off the daily protocols you've executed. Consistent adherence to these anchors is what fundamentally builds your identity architecture." />
              </div>
            </div>
            <div className="space-y-4">
              {dailyIntentions.map(item => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => handleDragStart(item.id)}
                  onDragOver={(e) => handleDragOver(e, item.id)}
                  onDragEnd={() => setDraggedItemId(null)}
                  className={`w-full group/item relative cursor-grab active:cursor-grabbing transition-all duration-300 ${draggedItemId === item.id ? 'opacity-20 scale-95 blur-sm' : ''}`}
                >
                    <button
                      type="button" onClick={() => toggleIntention(item.id)}
                      className={`w-full flex items-center justify-between p-6 rounded-[32px] border transition-all ${completedIds.includes(item.id) ? 'bg-brand-slate/10 dark:bg-brand-slate/20 border-brand-slate/40 shadow-inner' : 'bg-primary-sage dark:bg-white/5 border-secondary-sage/30 hover:border-accent-sage'} active:scale-95`}
                    >
                      <div className="flex items-center space-x-5 pointer-events-none">
                        <div className="flex items-center gap-2 opacity-20 group-hover/item:opacity-60 transition-opacity">
                           <div className="flex flex-col gap-0.5">
                              <div className="w-4 h-[1.5px] bg-text-sage"></div>
                              <div className="w-4 h-[1.5px] bg-text-sage"></div>
                              <div className="w-4 h-[1.5px] bg-text-sage"></div>
                           </div>
                        </div>
                        <div className={`p-3 rounded-2xl ${completedIds.includes(item.id) ? 'bg-brand-slate text-white' : 'bg-white dark:bg-stone-dark text-accent-sage'}`}>
                          <MinimalIcon icon={item.areaIcon} size={18} color="inherit" />
                        </div>
                        <span className={`text-[11px] font-black uppercase tracking-tight text-left ${completedIds.includes(item.id) ? 'text-text-sage dark:text-stone-light' : 'text-text-sage/50 dark:text-stone-light/40'}`}>{item.result}</span>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 pointer-events-none ${completedIds.includes(item.id) ? 'bg-brand-slate border-brand-slate shadow-md' : 'border-secondary-sage/40'}`}>
                        {completedIds.includes(item.id) && <MinimalIcon icon="check" size={12} color="text-white" />}
                      </div>
                    </button>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <div className="flex items-center space-x-4 ml-2">
              <div className="w-1.5 h-10 bg-accent-sage rounded-full"></div>
              <div className="flex items-center gap-4">
                <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Biological Baseline</h3>
                <InfoTooltip content="Calibrate your physiological state. Tracking wake times and emotional intensity reveals hidden patterns in your energetic capacity." />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-primary-sage dark:bg-white/5 p-6 rounded-[32px] border border-secondary-sage/30 space-y-3">
                <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40 ml-2">Wake Horizon</label>
                <input type="time" name="wakeUpTime" value={formData.wakeUpTime} onChange={handleChange} className="w-full bg-white dark:bg-stone-dark p-4 rounded-2xl text-xl font-black text-accent-sage outline-none shadow-sm" />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end px-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Actual Emotional State</label>
                    <button type="button" onClick={() => setShowAtlas(true)} className="text-[8px] font-black text-accent-sage uppercase tracking-widest hover:text-text-sage block">✨ Open Atlas</button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {renderCurrentFeelingTags()}
                </div>
                <input
                  type="text" name="emotionalState.actual" value={formData.emotionalState.actual} onChange={handleChange}
                  placeholder="Anchor current frequency..."
                  className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 text-sm font-bold outline-none focus:border-accent-sage"
                />
              </div>

              <div className="bg-primary-sage dark:bg-white/5 p-8 rounded-[40px] border border-secondary-sage/30 space-y-4">
                <div className="flex justify-between items-center ml-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Vibrational Intensity</label>
                  <span className="text-sm font-black text-accent-sage">{formData.emotionalState.intensity}/10</span>
                </div>
                <input type="range" name="emotionalState.intensity" min="1" max="10" value={formData.emotionalState.intensity} onChange={handleChange} className="w-full h-1.5 bg-secondary-sage/40 rounded-full appearance-none cursor-pointer accent-accent-sage" />
              </div>

              <div className="bg-primary-sage dark:bg-white/5 p-8 rounded-[40px] border border-secondary-sage/30 space-y-6 relative overflow-hidden">
                <style>{`
                  @keyframes breath-ventral {
                    0%, 100% { transform: scale(1); box-shadow: 0 0 20px rgba(30, 41, 59, 0.2); }
                    50% { transform: scale(1.15); box-shadow: 0 0 40px rgba(30, 41, 59, 0.4); }
                  }
                  @keyframes breath-sympathetic {
                    0%, 100% { transform: scale(1); box-shadow: 0 0 10px rgba(235, 94, 85, 0.3); }
                    50% { transform: scale(1.05); box-shadow: 0 0 25px rgba(235, 94, 85, 0.6); }
                  }
                  @keyframes breath-dorsal {
                    0%, 100% { transform: scale(0.9); opacity: 0.5; box-shadow: 0 0 5px rgba(18, 22, 51, 0.1); }
                    50% { transform: scale(0.92); opacity: 0.3; box-shadow: 0 0 10px rgba(18, 22, 51, 0.2); }
                  }
                  @keyframes breath-regulate {
                    0% { transform: scale(1); box-shadow: 0 0 20px rgba(30, 41, 59, 0.2); }
                    21% { transform: scale(1.6); box-shadow: 0 0 80px rgba(30, 41, 59, 0.5); } 
                    58% { transform: scale(1.6); box-shadow: 0 0 80px rgba(30, 41, 59, 0.5); } 
                    100% { transform: scale(1); box-shadow: 0 0 20px rgba(30, 41, 59, 0.2); }
                  }
                  @keyframes text-regulate {
                    0%, 20% { content: "INHALE"; }
                    21%, 57% { content: "HOLD"; }
                    58%, 100% { content: "EXHALE"; }
                  }
                  .regulate-text::before {
                    content: "INHALE";
                    animation: text-regulate 19s infinite;
                  }
                `}</style>
                
                <div className="flex justify-between items-center ml-2 relative z-10">
                  <div className="flex items-center gap-4">
                    <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Somatic State (Polyvagal)</label>
                    <InfoTooltip content="Ventral: Safe/Flow state. Sympathetic: Mobilized/Stressed. Dorsal: Shutdown/Numb. Identify your primary state to understand your resilience." />
                  </div>
                  <div className="flex items-center gap-4">
                    <InfoTooltip content="Initiates a 4-7-8 breathing sequence to physically shift your nervous system back into a Ventral (Safe) state." />
                    <button type="button" onClick={() => setIsRegulating(!isRegulating)} className={`px-4 py-2 text-[8px] font-black uppercase tracking-widest rounded-full shadow-md hover:scale-105 transition-all ${isRegulating ? 'bg-[#EB5E55] text-white' : 'bg-brand-slate text-white'}`}>
                        {isRegulating ? 'Stop Regulation' : 'Regulate Me'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center py-8 relative z-0">
                  <div className="relative flex items-center justify-center w-24 h-24 sm:w-32 sm:h-32">
                    <div 
                      className={`absolute inset-0 rounded-full transition-colors duration-1000 ${
                        isRegulating ? 'bg-brand-slate' : 
                        formData.emotionalState.vagalState === 'ventral' ? 'bg-brand-slate dark:bg-slate-700' : 
                        formData.emotionalState.vagalState === 'sympathetic' ? 'bg-[#EB5E55]' : 
                        'bg-brand-midnight dark:bg-slate-800'
                      }`}
                      style={{
                        animation: isRegulating ? 'breath-regulate 19s linear infinite' :
                                   formData.emotionalState.vagalState === 'ventral' ? 'breath-ventral 8s ease-in-out infinite' :
                                   formData.emotionalState.vagalState === 'sympathetic' ? 'breath-sympathetic 1.5s ease-in-out infinite' :
                                   'breath-dorsal 12s ease-in-out infinite'
                      }}
                    />
                    <span className="relative z-10 text-[9px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-white opacity-90 drop-shadow-md">
                      {isRegulating ? <span className="regulate-text"></span> : 
                        formData.emotionalState.vagalState === 'ventral' ? 'Flow' :
                        formData.emotionalState.vagalState === 'sympathetic' ? 'Alert' : 'Freeze'}
                    </span>
                  </div>
                  {isRegulating && (
                    <div className="mt-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
                      <p className="text-[11px] font-black text-brand-slate dark:text-stone-light uppercase tracking-widest">4-7-8 Protocol</p>
                      <p className="text-[9px] font-bold text-text-sage/50 dark:text-stone-light/40 uppercase tracking-widest mt-2 bg-primary-sage dark:bg-black/20 px-4 py-2 rounded-full border border-secondary-sage/20 shadow-sm">Inhale 4s &nbsp;•&nbsp; Hold 7s &nbsp;•&nbsp; Exhale 8s</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3 relative z-10">
                  <button type="button" onClick={() => setFormData(p => ({ ...p, emotionalState: { ...p.emotionalState, vagalState: 'ventral' } }))}
                    className={`flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all ${formData.emotionalState.vagalState === 'ventral' ? 'bg-brand-slate border-brand-slate text-white shadow-lg scale-105' : 'bg-white dark:bg-stone-dark border-secondary-sage/20 text-text-sage/30 hover:border-brand-slate/50'}`}>
                    <MinimalIcon icon="friendship" size={24} color="inherit" />
                    <span className="text-[8px] font-black uppercase tracking-widest leading-none">Safe & Social</span>
                  </button>
                  <button type="button" onClick={() => setFormData(p => ({ ...p, emotionalState: { ...p.emotionalState, vagalState: 'sympathetic' } }))}
                    className={`flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all ${formData.emotionalState.vagalState === 'sympathetic' ? 'bg-brand-coral border-brand-coral text-white shadow-lg scale-105' : 'bg-white dark:bg-stone-dark border-secondary-sage/20 text-text-sage/30 hover:border-brand-coral/50'}`}>
                    <MinimalIcon icon="bolt" size={24} color="inherit" />
                    <span className="text-[8px] font-black uppercase tracking-widest leading-none">Fight / Flight</span>
                  </button>
                  <button type="button" onClick={() => setFormData(p => ({ ...p, emotionalState: { ...p.emotionalState, vagalState: 'dorsal' } }))}
                    className={`flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all ${formData.emotionalState.vagalState === 'dorsal' ? 'bg-brand-midnight border-brand-midnight text-white shadow-lg scale-105' : 'bg-white dark:bg-stone-dark border-secondary-sage/20 text-text-sage/30 hover:border-brand-midnight/50'}`}>
                    <MinimalIcon icon="home" size={24} color="inherit" />
                    <span className="text-[8px] font-black uppercase tracking-widest leading-none">Freeze / Shut-down</span>
                  </button>
                </div>
                <div className="pt-8 border-t border-secondary-sage/20 space-y-5">
                  <span className="text-[9px] font-black uppercase tracking-widest text-text-sage/40 ml-2">Or Map By Current Sensation:</span>
                  <div className="flex flex-wrap gap-2.5">
                    {VAGAL_SENSATIONS.map(s => {
                      const isSelected = formData.emotionalState.actual.includes(s.term);
                      let styleClass = '';
                      if (s.state === 'ventral') styleClass = isSelected ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-md dark:border-slate-600' : 'bg-[#1E293B]/5 dark:bg-slate-800/80 text-[#1E293B] dark:text-slate-300 border-[#1E293B]/20 dark:border-slate-700 hover:bg-[#1E293B]/10 dark:hover:bg-slate-700';
                      if (s.state === 'sympathetic') styleClass = isSelected ? 'bg-[#EB5E55] text-white border-[#EB5E55] shadow-md' : 'bg-[#EB5E55]/10 dark:bg-[#EB5E55]/10 text-[#EB5E55] dark:text-rose-400 border-[#EB5E55]/20 dark:border-[#EB5E55]/40 hover:bg-[#EB5E55]/20';
                      if (s.state === 'dorsal') styleClass = isSelected ? 'bg-[#121633] text-white border-[#121633] shadow-md dark:border-slate-700' : 'bg-[#121633]/5 dark:bg-[#121633]/70 text-[#121633] dark:text-slate-400 border-[#121633]/20 dark:border-[#121633]/60 hover:bg-[#121633]/10 dark:hover:bg-[#121633]/90';
                      
                      return (
                        <button
                          key={s.term}
                          type="button"
                          onClick={() => {
                            setFormData(prev => {
                              const currentActual = prev.emotionalState.actual;
                              const terms = currentActual ? currentActual.split(',').map(t => t.trim()) : [];
                              let nextActual;
                              if (isSelected) {
                                nextActual = terms.filter(t => t !== s.term).join(', ');
                              } else {
                                nextActual = currentActual ? `${currentActual}, ${s.term}` : s.term;
                              }
                              return {
                                ...prev,
                                emotionalState: {
                                  ...prev.emotionalState,
                                  vagalState: s.state as 'ventral' | 'sympathetic' | 'dorsal',
                                  actual: nextActual
                                }
                              };
                            });
                          }}
                          className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all border ${styleClass}`}
                        >
                          {s.term}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="pt-16 border-t border-secondary-sage/20 flex flex-col items-center relative z-10">
          <textarea
            name="brainDump" value={formData.brainDump} onChange={handleChange}
            placeholder="Narrate today as your Future Self: 'I moved with mastery when...'"
            className="w-full h-40 bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-[40px] p-10 text-base font-medium outline-none focus:ring-1 focus:ring-accent-sage resize-none shadow-inner text-text-sage dark:text-stone-light italic mb-10 leading-relaxed"
          />
          <button
            type="submit" disabled={isSaving}
            className="px-24 py-8 bg-text-sage dark:bg-stone-light text-white dark:text-text-sage rounded-full font-black text-[14px] uppercase tracking-[0.5em] shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            {isSaving ? 'Establishing Alignment...' : 'Seal Daily Audit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ArchitectureLogForm;
