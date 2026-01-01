
import React, { useState, useMemo } from 'react';
import { ArchitectureLog, AppState, IntentionArea, CategoryId, MetricGauge, PhysicalActivity } from '../types';
import { EMOTION_DICTIONARY } from '../constants';
import MinimalIcon from './MinimalIcon';

interface ArchitectureLogProps {
  state: AppState;
  onSave: (log: Omit<ArchitectureLog, 'id' | 'coherenceScore' | 'sentimentScore' | 'userId'>, completedDailyIds: string[], gratitudeContent?: string) => void;
  isSaving: boolean;
}

type AugmentedMetricGauge = MetricGauge & { entityName: string; entityType: string };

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
    );
  }, [state.areas]);

  const activeGrowthGoals = useMemo(() => {
    const careerArea = state.areas[CategoryId.CAREER];
    if (!careerArea?.careerEntities) return [];
    return careerArea.careerEntities.flatMap(e => 
      e.metrics.growthGoals.filter(m => m.enabled).map(m => ({ ...m, entityName: e.name, entityType: e.type }))
    );
  }, [state.areas]);

  const [completedIds, setCompletedIds] = useState<string[]>(() => 
    dailyIntentions.filter(i => i.dailyCompletions?.includes(today)).map(i => i.id)
  );

  const [localGoals, setLocalGoals] = useState<AugmentedMetricGauge[]>(activeGrowthGoals);
  const [physicalActivities, setPhysicalActivities] = useState<PhysicalActivity[]>([]);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivityLabel, setNewActivityLabel] = useState('');
  const [newActivityUnit, setNewActivityUnit] = useState('reps');
  
  const [showAtlas, setShowAtlas] = useState(false);
  const [atlasSearch, setAtlasSearch] = useState('');
  
  const [fieroMessage, setFieroMessage] = useState<string | null>(null);
  const [gratitudeSeed, setGratitudeSeed] = useState('');

  const [formData, setFormData] = useState({
    date: today,
    wakeUpTime: '06:00',
    meditationMinutes: 0,
    financials: { investmentContribution: 0, debtReduction: 0, currentBalance: 0 },
    business: { attorneyCount: 0, activeClients: 0, feeCollectionRate: 0 },
    emotionalState: { intended: '', actual: '', intensity: 5 },
    brainDump: ''
  });

  const toggleIntention = (id: string) => {
    setCompletedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const updateLocalGoal = (id: string, deltaOrVal: number, isDirect = false) => {
    setLocalGoals(prev => prev.map(g => {
      if (g.id !== id) return g;
      const newVal = isDirect ? deltaOrVal : Math.max(0, g.value + deltaOrVal);
      const isComplete = g.type === 'fixed' 
        ? newVal >= g.target 
        : newVal >= (g.baseline || 0) * (1 + g.target/100);
      
      if (isComplete && (!g.value || newVal > g.value)) {
        setFieroMessage(`EMBODIED: ${g.label}`);
        setTimeout(() => setFieroMessage(null), 3000);
      }
      return { ...g, value: newVal, lastUpdated: new Date().toISOString() };
    }));
  };

  const addPhysicalActivity = () => {
    if (!newActivityLabel.trim()) return;
    const newAct: PhysicalActivity = { id: Date.now().toString(), label: newActivityLabel.trim(), value: 0, unit: newActivityUnit || 'reps' };
    setPhysicalActivities(prev => [...prev, newAct]);
    setNewActivityLabel('');
    setNewActivityUnit('reps');
    setShowAddActivity(false);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, physicalActivities }, completedIds, gratitudeSeed);
  };

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) => 
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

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
                {atlasEmotions.map(([name]) => (
                  <button key={name} onClick={() => {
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

      {fieroMessage && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-text-sage/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="text-center space-y-6">
              <div className="text-8xl animate-bounce">🏛️</div>
              <h2 className="text-4xl font-header font-black text-white uppercase tracking-tighter">{fieroMessage}</h2>
              <p className="text-accent-sage font-black uppercase tracking-[0.4em] text-xs">Identity Alignment Locked</p>
           </div>
        </div>
      )}

      <header className="text-center mb-16 relative z-10">
        <div className="w-12 h-1 bg-accent-sage/20 mx-auto mb-8 rounded-full"></div>
        <h2 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Master Audit HUD</h2>
        <p className="text-[10px] font-bold text-accent-sage uppercase tracking-widest mt-2">Daily Trajectory Calibration Protocol</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <section className="space-y-8">
            <div className="flex items-center space-x-4 ml-2">
              <div className="w-1.5 h-10 bg-emerald-400 rounded-full"></div>
              <div>
                <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Protocol Adherence</h3>
                <p className="text-[9px] font-bold text-text-sage/30 uppercase">Daily Manifestations</p>
              </div>
            </div>
            <div className="space-y-4">
              {dailyIntentions.map(item => (
                <button
                  key={item.id} type="button" onClick={() => toggleIntention(item.id)}
                  className={`w-full flex items-center justify-between p-6 rounded-[32px] border transition-all ${completedIds.includes(item.id) ? 'bg-emerald-50 dark:bg-emerald-950/10 border-emerald-500/40 shadow-inner' : 'bg-primary-sage dark:bg-white/5 border-secondary-sage/30 hover:border-accent-sage'}`}
                >
                  <div className="flex items-center space-x-5">
                    <div className={`p-3 rounded-2xl ${completedIds.includes(item.id) ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-stone-dark text-accent-sage'}`}>
                      <MinimalIcon icon={item.areaIcon} size={18} color="inherit" />
                    </div>
                    <span className={`text-[11px] font-black uppercase tracking-tight text-left ${completedIds.includes(item.id) ? 'text-text-sage dark:text-stone-light' : 'text-text-sage/50 dark:text-stone-light/40'}`}>{item.result}</span>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${completedIds.includes(item.id) ? 'bg-emerald-500 border-emerald-500 shadow-md' : 'border-secondary-sage/40'}`}>
                    {completedIds.includes(item.id) && <MinimalIcon icon="check" size={12} color="text-white" />}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-8">
             <div className="flex items-center space-x-4 ml-2">
               <div className="w-1.5 h-10 bg-accent-sage rounded-full"></div>
               <div>
                 <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Biological Baseline</h3>
                 <p className="text-[9px] font-bold text-text-sage/30 uppercase">Human Performance Metrics</p>
               </div>
             </div>
             
             <div className="space-y-6">
                <div className="bg-primary-sage dark:bg-white/5 p-6 rounded-[32px] border border-secondary-sage/30 space-y-3">
                   <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40 ml-2">Wake Horizon</label>
                   <input type="time" name="wakeUpTime" value={formData.wakeUpTime} onChange={handleChange} className="w-full bg-white dark:bg-stone-dark p-4 rounded-2xl text-xl font-black text-accent-sage focus:ring-1 focus:ring-accent-sage outline-none shadow-sm" />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-end px-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Actual Emotional State</label>
                      <button type="button" onClick={() => setShowAtlas(true)} className="text-[8px] font-black text-accent-sage uppercase tracking-widest hover:text-text-sage block">✨ Open Atlas</button>
                    </div>
                  </div>
                  <input 
                    type="text" name="emotionalState.actual" value={formData.emotionalState.actual} onChange={handleChange} 
                    placeholder="Enter current frequency..."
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
             </div>
          </section>
        </div>

        {/* BOTTOM ACTION */}
        <div className="pt-16 border-t border-secondary-sage/20 flex flex-col items-center relative z-10">
           <textarea 
             name="brainDump" value={formData.brainDump} onChange={handleChange}
             placeholder="Narrate today as your high-performance Future Self: 'I moved with mastery when...'"
             className="w-full h-40 bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-[40px] p-10 text-base font-medium outline-none focus:ring-1 focus:ring-accent-sage resize-none shadow-inner leading-relaxed text-text-sage dark:text-stone-light italic mb-10"
           />
          <button 
            type="submit" disabled={isSaving}
            className="px-24 py-8 bg-text-sage dark:bg-stone-light text-white dark:text-text-sage rounded-full font-black text-[14px] uppercase tracking-[0.5em] shadow-[0_32px_64px_rgba(0,0,0,0.15)] hover:scale-105 active:scale-95 transition-all"
          >
            {isSaving ? 'Establishing Alignment...' : 'Seal Daily Audit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ArchitectureLogForm;
