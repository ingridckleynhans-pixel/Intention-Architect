
import React, { useState, useMemo } from 'react';
import { ArchitectureLog, AppState, IntentionArea, CategoryId, MetricGauge, PhysicalActivity } from '../types';
import { getDynamicTargets } from '../services/coherenceEngine';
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
  const [newActivityLabel, setNewActivityLabel] = useState('');
  const [newActivityUnit, setNewActivityUnit] = useState('reps');
  const [showAddActivity, setShowAddActivity] = useState(false);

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
    const newAct: PhysicalActivity = {
      id: Date.now().toString(),
      label: newActivityLabel.trim(),
      value: 0,
      unit: newActivityUnit || 'reps'
    };
    setPhysicalActivities(prev => [...prev, newAct]);
    setNewActivityLabel('');
    setNewActivityUnit('reps');
    setShowAddActivity(false);
  };

  const removePhysicalActivity = (id: string) => {
    setPhysicalActivities(prev => prev.filter(a => a.id !== id));
  };

  const updateActivityValue = (id: string, delta: number) => {
    setPhysicalActivities(prev => prev.map(a => 
      a.id === id ? { ...a, value: Math.max(0, a.value + delta) } : a
    ));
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

  return (
    <div className="bg-white dark:bg-stone-dark rounded-[56px] p-8 sm:p-14 border-2 border-secondary-sage/40 shadow-2xl animate-in zoom-in-95 duration-500 max-w-6xl mx-auto relative overflow-hidden">
      <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
      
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
        {/* SECTOR 1: PROTOCOL ADHERENCE */}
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

          {/* SECTOR 2: BIOLOGICAL BASELINE */}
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
                  <div className="flex items-center justify-between px-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Physical Load</label>
                    <button 
                      type="button" 
                      onClick={() => setShowAddActivity(true)}
                      className="text-[9px] font-black uppercase tracking-widest text-accent-sage hover:text-text-sage transition-colors"
                    >
                      + Add Kinetic Anchor
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {physicalActivities.map(act => (
                      <div key={act.id} className="bg-white dark:bg-stone-dark p-6 rounded-[32px] border border-secondary-sage/40 flex items-center justify-between shadow-sm animate-in slide-in-from-left-2">
                         <div className="space-y-1">
                            <p className="text-[11px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{act.label}</p>
                            <span className="text-[8px] font-bold text-text-sage/30 uppercase">{act.unit}</span>
                         </div>
                         <div className="flex items-center space-x-4 bg-primary-sage dark:bg-black/20 p-1.5 rounded-full border border-secondary-sage/20">
                            <button type="button" onClick={() => updateActivityValue(act.id, -1)} className="w-10 h-10 rounded-full bg-white dark:bg-stone-dark border border-secondary-sage/40 text-xl font-black active:scale-90">-</button>
                            <span className="text-xl font-black text-accent-sage min-w-[3rem] text-center">{act.value}</span>
                            <button type="button" onClick={() => updateActivityValue(act.id, 1)} className="w-10 h-10 rounded-full bg-white dark:bg-stone-dark border border-secondary-sage/40 text-xl font-black active:scale-90">+</button>
                         </div>
                         <button type="button" onClick={() => removePhysicalActivity(act.id)} className="p-3 text-text-sage/10 hover:text-rose-400 transition-colors">
                           <MinimalIcon icon="trash" size={16} color="inherit" />
                         </button>
                      </div>
                    ))}
                    {physicalActivities.length === 0 && !showAddActivity && (
                      <button 
                        type="button" 
                        onClick={() => setShowAddActivity(true)}
                        className="py-10 border-2 border-dashed border-secondary-sage/30 rounded-[32px] text-[10px] font-black uppercase tracking-widest text-text-sage/20 hover:border-accent-sage/30 hover:text-accent-sage/40 transition-all"
                      >
                        No activities tracked today. Start movement protocol?
                      </button>
                    )}
                  </div>

                  {showAddActivity && (
                    <div className="bg-secondary-sage/10 dark:bg-white/5 p-6 rounded-[32px] border border-accent-sage/20 space-y-4 animate-in zoom-in-95">
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" placeholder="Activity (e.g. Walking)" 
                          value={newActivityLabel} onChange={(e) => setNewActivityLabel(e.target.value)}
                          className="w-full bg-white dark:bg-stone-dark p-4 rounded-xl text-[10px] font-black uppercase outline-none border border-secondary-sage/40"
                        />
                        <input 
                          type="text" placeholder="Unit (steps, reps, km)" 
                          value={newActivityUnit} onChange={(e) => setNewActivityUnit(e.target.value)}
                          className="w-full bg-white dark:bg-stone-dark p-4 rounded-xl text-[10px] font-black uppercase outline-none border border-secondary-sage/40"
                        />
                      </div>
                      <div className="flex gap-4">
                        <button type="button" onClick={() => setShowAddActivity(false)} className="flex-1 py-4 text-[9px] font-black uppercase tracking-widest text-text-sage/40">Cancel</button>
                        <button type="button" onClick={addPhysicalActivity} className="flex-1 py-4 bg-accent-sage text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg">Confirm Anchor</button>
                      </div>
                    </div>
                  )}
                </div>
             </div>

             <div className="bg-primary-sage dark:bg-white/5 p-8 rounded-[40px] border border-secondary-sage/30 space-y-4">
                <div className="flex justify-between items-center ml-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-text-sage/40">Vibrational Intensity</label>
                  <span className="text-sm font-black text-accent-sage">{formData.emotionalState.intensity}/10</span>
                </div>
                <input type="range" name="emotionalState.intensity" min="1" max="10" value={formData.emotionalState.intensity} onChange={handleChange} className="w-full h-1.5 bg-secondary-sage/40 rounded-full appearance-none cursor-pointer accent-accent-sage" />
             </div>
          </section>
        </div>

        {/* SECTOR 3: EMPIRE MOMENTUM */}
        {localGoals.length > 0 && (
          <section className="space-y-8 pt-8 border-t border-secondary-sage/20">
             <div className="flex items-center space-x-4 ml-2">
               <div className="w-1.5 h-10 bg-amber-400 rounded-full"></div>
               <div>
                 <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Empire Momentum</h3>
                 <p className="text-[9px] font-bold text-text-sage/30 uppercase">Asset & Mastery Updates</p>
               </div>
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {localGoals.map(m => (
                   <div key={m.id} className="p-8 bg-white dark:bg-stone-dark border-2 border-primary-sage dark:border-white/5 rounded-[48px] shadow-sm space-y-6 hover:border-accent-sage/30 transition-all">
                      <div className="flex justify-between">
                         <span className="text-[7px] font-black uppercase text-accent-sage bg-accent-sage/5 px-3 py-1 rounded-full">{m.entityName}</span>
                         {m.isHighImpact && <span className="text-amber-500">★</span>}
                      </div>
                      <h4 className="text-[11px] font-black uppercase text-text-sage dark:text-stone-light tracking-widest">{m.label}</h4>
                      <div className="flex items-center justify-between bg-primary-sage dark:bg-black/20 p-2 rounded-full border border-secondary-sage/20">
                         <button type="button" onClick={() => updateLocalGoal(m.id, -1)} className="w-12 h-12 rounded-full bg-white dark:bg-stone-dark border border-secondary-sage/40 text-2xl font-black active:scale-90">-</button>
                         <div className="flex-1 text-center">
                            <span className="text-3xl font-black text-text-sage dark:text-stone-light">{m.value}</span>
                            <span className="text-[10px] font-bold text-text-sage/30 ml-2 uppercase">{m.unit}</span>
                         </div>
                         <button type="button" onClick={() => updateLocalGoal(m.id, 1)} className="w-12 h-12 rounded-full bg-white dark:bg-stone-dark border border-secondary-sage/40 text-2xl font-black active:scale-90">+</button>
                      </div>
                   </div>
                ))}
             </div>
          </section>
        )}

        {/* SECTOR 4: IDENTITY & ABUNDANCE */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8 border-t border-secondary-sage/20">
           <div className="space-y-6">
              <div className="flex items-center space-x-4 ml-2">
                 <div className="w-1.5 h-10 bg-indigo-400 rounded-full"></div>
                 <div>
                   <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Identity Transcript</h3>
                   <p className="text-[9px] font-bold text-text-sage/30 uppercase">Future-Self Linguistic Sync</p>
                 </div>
              </div>
              <textarea 
                name="brainDump" value={formData.brainDump} onChange={handleChange}
                placeholder="Narrate today as your high-performance Future Self: 'I moved with mastery when...'"
                className="w-full h-64 bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-[40px] p-10 text-base font-medium outline-none focus:ring-1 focus:ring-accent-sage resize-none shadow-inner leading-relaxed text-text-sage dark:text-stone-light italic"
              />
           </div>

           <div className="space-y-6">
              <div className="flex items-center space-x-4 ml-2">
                 <div className="w-1.5 h-10 bg-accent-coral rounded-full"></div>
                 <div>
                   <h3 className="text-xs font-header font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Seed of Thanks</h3>
                   <p className="text-[9px] font-bold text-text-sage/30 uppercase">Vault Anchor Point</p>
                 </div>
              </div>
              <textarea 
                value={gratitudeSeed} onChange={(e) => setGratitudeSeed(e.target.value)}
                placeholder="Grateful for..."
                className="w-full h-64 bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-[40px] p-10 text-base font-medium outline-none focus:ring-1 focus:ring-accent-coral resize-none shadow-inner leading-relaxed text-text-sage dark:text-stone-light italic"
              />
           </div>
        </section>

        <div className="pt-16 border-t border-secondary-sage/20 flex flex-col items-center relative z-10">
          <button 
            type="submit" disabled={isSaving}
            className="px-24 py-8 bg-text-sage dark:bg-stone-light text-white dark:text-text-sage rounded-full font-black text-[14px] uppercase tracking-[0.5em] shadow-[0_32px_64px_rgba(0,0,0,0.15)] hover:scale-105 active:scale-95 transition-all"
          >
            {isSaving ? 'Establishing Alignment...' : 'Seal Daily Audit'}
          </button>
          <p className="text-[8px] font-bold text-text-sage/20 uppercase tracking-[0.4em] mt-10">Coherence Engine Verification Sequence Active</p>
        </div>
      </form>
    </div>
  );
};

export default ArchitectureLogForm;
