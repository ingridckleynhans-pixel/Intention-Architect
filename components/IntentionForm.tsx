
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IntentionArea, IntentionItem, CategoryId, CareerEntity, CareerEntityType, Milestone, MilestoneStatus, ItemStatus, MetricGauge, MetricType, DisplayMode, TimeHorizon } from '../types';
import { EMOTION_DICTIONARY } from '../constants';
import { generateAffirmationsForItem } from '../services/geminiService';
import MinimalIcon from './MinimalIcon';

interface IntentionFormProps {
  area: IntentionArea;
  onUpdate: (area: IntentionArea) => void;
  userId: string;
}

const getStatusConfig = (status: ItemStatus | MilestoneStatus) => {
  switch (status) {
    case 'not-started': 
      return { 
        color: 'bg-stone-300 dark:bg-stone-700', 
        text: 'Potential: Not yet initiated in the physical plane.', 
        icon: 'dashboard', 
        glow: '' 
      };
    case 'on-track': 
      return { 
        color: 'bg-[#43C287]', 
        text: 'Kinetic Momentum: Active execution and aligned progress.', 
        icon: 'bolt', 
        glow: 'shadow-[0_0_15px_rgba(67,194,135,0.5)] ring-2 ring-[#43C287]/20' 
      }; 
    case 'attention': 
    case 'delayed': 
      return { 
        color: 'bg-[#E28B85]', 
        text: 'Strategic Friction: Stalled progress requiring course correction.', 
        icon: 'info', 
        glow: 'shadow-[0_0_15px_rgba(226,139,133,0.5)] ring-2 ring-[#E28B85]/20' 
      }; 
    case 'completed': 
      return { 
        color: 'bg-[#5B8FF9]', 
        text: 'Manifested: Intention fully realized and anchored in reality.', 
        icon: 'check', 
        glow: 'shadow-[0_0_15px_rgba(91,143,249,0.5)] ring-2 ring-[#5B8FF9]/20' 
      }; 
    default: 
      return { 
        color: 'bg-secondary-sage', 
        text: 'Pending Analysis', 
        icon: 'target', 
        glow: '' 
      };
  }
};

const getHorizonLabel = (horizon: TimeHorizon) => {
  switch (horizon) {
    case 'proximity': return 'Proximity Self';
    case 'emerging': return 'Emerging Self';
    case 'ultimate': return 'Ultimate Self';
  }
};

const IntentionForm: React.FC<IntentionFormProps> = ({ area, onUpdate, userId }) => {
  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAtlas, setShowAtlas] = useState(false);
  const [atlasSearch, setAtlasSearch] = useState('');
  const [showEntityModal, setShowEntityModal] = useState(false);
  const [editingEntityId, setEditingEntityId] = useState<string | null>(null);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [isGeneratingAffirmations, setIsGeneratingAffirmations] = useState(false);
  
  const [renamingEntityId, setRenamingEntityId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  
  const [newMilestoneLabel, setNewMilestoneLabel] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');

  const careerEntities = area.careerEntities || [];

  const initialFormState = useMemo((): Omit<IntentionItem, 'id'> => ({
    userId,
    result: '', thought: '', feeling: '', action: '',
    affirmations: [],
    subType: careerEntities.find(e => e.isPriority)?.id || careerEntities[0]?.id || '',
    targetHorizon: 'proximity' as TimeHorizon, 
    status: 'on-track' as ItemStatus, 
    goalDate: 'Daily', 
    dailyCompletions: [], 
    completedDate: '', 
    milestones: [], 
    isHighImpact: false
  }), [userId, careerEntities]);

  const [formItem, setFormItem] = useState<Omit<IntentionItem, 'id'>>(initialFormState);

  useEffect(() => {
    setEditingId(null);
    setFormItem(initialFormState);
  }, [area.id]); 

  const initialGoalForm = {
    label: '', enabled: true, type: 'fixed' as MetricType, displayMode: 'counter' as DisplayMode, value: 0, target: 0, baseline: 0, unit: '', isHighImpact: false
  };
  const [goalForm, setGoalForm] = useState<Omit<MetricGauge, 'id' | 'lastUpdated'>>(initialGoalForm);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormItem(prev => ({ ...prev, [name]: value }));
  };

  const handleAiAffirmations = async () => {
    if (!formItem.result.trim()) return;
    setIsGeneratingAffirmations(true);
    try {
      const generated = await generateAffirmationsForItem(formItem);
      setFormItem(prev => ({ ...prev, affirmations: generated }));
    } finally {
      setIsGeneratingAffirmations(false);
    }
  };

  const handleAddItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formItem.result.trim()) return;
    
    let updatedItems: IntentionItem[];
    if (editingId) {
      updatedItems = area.items.map(i => i.id === editingId ? { ...formItem, id: editingId } as IntentionItem : i);
      setEditingId(null);
    } else {
      updatedItems = [...area.items, { ...formItem, id: Date.now().toString() } as IntentionItem];
    }
    
    onUpdate({ ...area, items: updatedItems });
    setFormItem(initialFormState);
    setNewMilestoneLabel('');
    setNewMilestoneDate('');
  };

  const handleEditItem = (item: IntentionItem) => {
    setEditingId(item.id);
    setFormItem({ ...item });
    if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm("Permanently delete this record?")) {
      onUpdate({ ...area, items: area.items.filter(i => i.id !== id) });
    }
  };

  const updateItemStatus = (itemId: string, status: ItemStatus) => {
    const updatedItems = area.items.map(item => item.id === itemId ? { ...item, status } : item);
    onUpdate({ ...area, items: updatedItems });
  };

  const updateMilestoneStatus = (itemId: string, milestoneId: string, status: MilestoneStatus) => {
    const updatedItems = area.items.map(item => {
      if (item.id !== itemId) return item;
      const updatedMilestones = (item.milestones || []).map(ms => ms.id === milestoneId ? { ...ms, status } : ms);
      return { ...item, milestones: updatedMilestones };
    });
    onUpdate({ ...area, items: updatedItems });
  };

  const handleAddEntity = (type: CareerEntityType) => {
    const newEntity: CareerEntity = {
      id: `entity-${Date.now()}`,
      name: type === 'Business' ? 'New Venture' : 'New Employment',
      type,
      isPriority: careerEntities.length === 0,
      metrics: { alignmentScore: 50, growthGoals: [] }
    };
    onUpdate({ ...area, careerEntities: [...careerEntities, newEntity] });
  };

  const handleSaveGoal = (entityId: string) => {
    const entity = careerEntities.find(e => e.id === entityId)!;
    let updatedGoals: MetricGauge[];
    if (editingGoalId) {
      updatedGoals = entity.metrics.growthGoals.map(g => 
        g.id === editingGoalId ? { ...goalForm, id: editingGoalId, lastUpdated: new Date().toISOString() } as MetricGauge : g
      );
    } else {
      const newGoal: MetricGauge = { ...goalForm, id: `goal-${Date.now()}`, lastUpdated: new Date().toISOString() };
      updatedGoals = [...entity.metrics.growthGoals, newGoal];
    }
    onUpdate({ ...area, careerEntities: careerEntities.map(e => e.id === entityId ? { ...e, metrics: { ...e.metrics, growthGoals: updatedGoals } } : e) });
    setShowAddGoal(false);
    setEditingGoalId(null);
    setGoalForm(initialGoalForm);
  };

  const handleUpdateEntityName = (id: string, name: string) => {
    onUpdate({
      ...area,
      careerEntities: careerEntities.map(e => e.id === id ? { ...e, name: name.toUpperCase() } : e)
    });
  };

  const saveRename = () => {
    if (renamingEntityId && tempName.trim()) {
      handleUpdateEntityName(renamingEntityId, tempName.trim());
      setRenamingEntityId(null);
    }
  };

  const handleAddMilestone = () => {
    if (!newMilestoneLabel || !newMilestoneDate) return;
    const ms: Milestone = {
      id: Date.now().toString(),
      label: newMilestoneLabel,
      targetDate: newMilestoneDate,
      status: 'on-track'
    };
    setFormItem(prev => ({ ...prev, milestones: [...(prev.milestones || []), ms] }));
    setNewMilestoneLabel('');
    setNewMilestoneDate('');
  };

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) => 
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

  return (
    <div className="space-y-16 pb-32 animate-in fade-in duration-500">
      {/* HUD Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 px-2">
        <div className="flex items-center space-x-6">
          <div className="p-4 bg-white dark:bg-stone-dark rounded-3xl border border-accent-sage/20 shadow-sm">
            <MinimalIcon icon={area.icon} size={32} color="text-accent-sage" title={`${area.title} context icon.`} />
          </div>
          <div>
            <h2 className="text-3xl md:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{area.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-text-sage/40 dark:text-stone-light/30 font-bold uppercase tracking-widest text-[10px]">Strategic Blueprinting HUD</p>
              <MinimalIcon icon="info" size={10} color="text-accent-sage/30" title="Modify your intentions and professional assets for this life dimension." />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-stone-dark px-10 py-8 rounded-[40px] border border-accent-sage/40 shadow-2xl flex flex-col space-y-5 min-w-[340px] relative overflow-hidden animate-discovery-pulse group/cal">
           <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>
           <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center space-x-3">
                 <div className="w-1.5 h-1.5 bg-accent-sage rounded-full animate-pulse"></div>
                 <label className="text-[10px] font-black text-text-sage/60 dark:text-stone-light/60 uppercase tracking-[0.25em] flex items-center gap-2">
                    Subjective Calibration
                    <MinimalIcon icon="info" size={10} color="text-accent-sage/30" title="Your manual assessment of how aligned you feel with this area." />
                 </label>
              </div>
              <div className="bg-text-sage dark:bg-stone-light px-4 py-1.5 rounded-xl shadow-lg transform group-hover/cal:scale-110 transition-transform">
                 <span className="text-sm font-black text-white dark:text-text-sage font-mono">{area.alignmentScore}%</span>
              </div>
           </div>
           <div className="relative pt-2 px-2 z-10">
              <input 
                 type="range" 
                 min="0" 
                 max="100" 
                 value={area.alignmentScore} 
                 onChange={(e) => onUpdate({ ...area, alignmentScore: parseInt(e.target.value) })} 
                 className="w-full h-2 bg-secondary-sage/30 dark:bg-white/5 rounded-full appearance-none cursor-pointer accent-accent-sage mt-4"
              />
           </div>
           <p className="text-[8px] font-bold text-accent-sage/50 uppercase tracking-[0.4em] text-center relative z-10 group-hover/cal:text-accent-sage transition-colors">Trajectory Alignment Protocol</p>
        </div>
      </header>

      {/* Professional Assets Section */}
      {area.id === CategoryId.CAREER && (
        <section className="space-y-10 animate-in slide-in-from-bottom-2 duration-500">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 relative z-20">
              <div className="flex items-center gap-3">
                <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.5em]">Active Professional Assets</h3>
                <MinimalIcon icon="info" size={12} color="text-accent-sage/20" title="Manage your businesses and employment frameworks here." />
              </div>
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                 <button 
                  type="button" 
                  onClick={() => handleAddEntity('Business')} 
                  className="px-10 py-5 bg-white dark:bg-stone-dark/40 border border-secondary-sage/40 rounded-full text-[10px] font-black uppercase tracking-[0.3em] hover:bg-primary-sage hover:border-accent-sage transition-all shadow-sm active:scale-95 relative z-10"
                 >
                   + NEW BUSINESS
                 </button>
                 <button 
                  type="button" 
                  onClick={() => handleAddEntity('Employment')} 
                  className="px-10 py-5 bg-white dark:bg-stone-dark/40 border border-secondary-sage/40 rounded-full text-[10px] font-black uppercase tracking-[0.3em] hover:bg-primary-sage hover:border-accent-sage transition-all shadow-sm active:scale-95 relative z-10"
                 >
                   + NEW EMPLOYMENT
                 </button>
              </div>
           </div>

           {careerEntities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2">
                {careerEntities.map(entity => (
                  <div key={entity.id} className="bg-white dark:bg-stone-dark p-10 rounded-[56px] border border-secondary-sage/30 shadow-xl transition-all hover:shadow-2xl group relative overflow-hidden">
                     <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
                     <div className="flex items-start justify-between mb-10 relative z-10">
                        <div className="flex items-center space-x-6 flex-1 min-w-0">
                           <div className={`w-20 h-20 rounded-[28px] shrink-0 flex items-center justify-center shadow-inner ${entity.type === 'Business' ? 'bg-secondary-sage/30 text-accent-sage' : 'bg-primary-sage text-accent-sage dark:bg-white/5'}`}>
                              <MinimalIcon icon={entity.type === 'Business' ? 'career' : 'suit'} size={32} color="inherit" title={`${entity.type} Asset.`} />
                           </div>
                           <div className="space-y-1 flex-1 min-w-0">
                              {renamingEntityId === entity.id ? (
                                <div className="flex items-center gap-2 pr-4 animate-in zoom-in-95 duration-200">
                                  <input 
                                    autoFocus
                                    type="text"
                                    value={tempName}
                                    onChange={(e) => setTempName(e.target.value)}
                                    onBlur={saveRename}
                                    onKeyDown={(e) => e.key === 'Enter' && saveRename()}
                                    className="w-full bg-primary-sage dark:bg-black/20 border-2 border-accent-sage rounded-xl px-4 py-2 text-sm font-black uppercase tracking-widest outline-none focus:ring-4 focus:ring-accent-sage/10 text-text-sage dark:text-stone-light"
                                    placeholder="Enter Name..."
                                  />
                                  <button onClick={saveRename} className="p-2 bg-accent-sage text-white rounded-lg shadow-lg hover:scale-110 active:scale-95 transition-all"><MinimalIcon icon="check" size={14} color="text-white" /></button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-3">
                                  <h4 className="text-xl font-black text-text-sage dark:text-stone-light uppercase tracking-widest leading-tight truncate">{entity.name}</h4>
                                  <button 
                                    onClick={() => { setRenamingEntityId(entity.id); setTempName(entity.name); }}
                                    className="p-2 bg-secondary-sage/10 dark:bg-white/5 rounded-lg text-text-sage/30 hover:text-accent-sage transition-all group-hover:opacity-100"
                                    title="Rename Asset"
                                  >
                                    <MinimalIcon icon="edit" size={12} color="inherit" />
                                  </button>
                                </div>
                              )}
                              <span className="px-4 py-1 bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 rounded-full text-[8px] font-black text-text-sage/40 uppercase tracking-widest">{entity.type} Entity</span>
                           </div>
                        </div>
                        <div className="flex items-center space-x-4 shrink-0">
                           <button 
                            type="button" 
                            onClick={() => { setEditingEntityId(entity.id); setShowEntityModal(true); }} 
                            className="p-4 bg-white dark:bg-stone-dark rounded-2xl border border-secondary-sage/40 text-text-sage/20 hover:text-accent-sage shadow-md hover:scale-110 transition-all active:scale-95"
                            title="Calibrate Metrics"
                           >
                             <MinimalIcon icon="dashboard" size={18} color="inherit" title="Modify performance gauges for this asset." />
                           </button>
                           <button 
                            type="button" 
                            onClick={() => onUpdate({ ...area, careerEntities: careerEntities.filter(e => e.id !== entity.id) })} 
                            className="p-4 bg-white dark:bg-stone-dark rounded-2xl border border-secondary-sage/40 text-text-sage/20 hover:text-rose-500 shadow-md hover:scale-110 transition-all active:scale-95"
                            title="Purge Record"
                           >
                             <MinimalIcon icon="trash" size={18} color="inherit" title="Permanently delete this professional asset." />
                           </button>
                        </div>
                     </div>

                     <div className="space-y-4 relative z-10">
                        {entity.metrics.growthGoals.slice(0, 3).map(goal => (
                          <div key={goal.id} className="bg-primary-sage/40 dark:bg-white/5 p-6 rounded-[32px] border border-secondary-sage/10">
                             <div className="flex justify-between items-center mb-3 px-1">
                                <div className="flex items-center gap-2">
                                  <p className="text-[9px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.3em]">{goal.label}</p>
                                  <MinimalIcon icon="info" size={8} color="text-accent-sage/20" title={`Current: ${goal.value} / Target: ${goal.target}`} />
                                </div>
                                <span className="text-[11px] font-black text-accent-sage">{goal.value}<span className="text-[8px] opacity-40 ml-1">{goal.unit}</span></span>
                             </div>
                             <div className="h-1.5 w-full bg-secondary-sage/20 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-accent-sage transition-all duration-1000" 
                                  style={{ width: `${Math.min((goal.value / (goal.target || 1)) * 100, 100)}%` }} 
                                />
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                ))}
              </div>
           ) : null}
        </section>
      )}

      {/* BLUEPRINT FORM */}
      <section ref={formRef} className="space-y-16 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 px-2">
          <div className="flex items-center space-x-8">
            <div className="w-16 h-[2px] bg-secondary-sage/40"></div>
            <h3 className="text-[14px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.8em]">
              {editingId ? 'Modify Manifestation' : 'New Manifestation'}
            </h3>
          </div>
          
          <div className="flex flex-col items-center md:items-end space-y-6">
            <div className="space-y-3 w-full md:w-auto">
              <label className="text-[9px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em] ml-2 block md:text-right flex items-center justify-end gap-2">
                 Future Self Horizon
                 <MinimalIcon icon="info" size={10} color="text-accent-sage/30" title="The temporal distance this intention targets (Proximity: 0-2y, Emerging: 3-5y, Ultimate: 10y+)." />
              </label>
              <div className="flex items-center bg-white dark:bg-stone-dark border border-secondary-sage/40 rounded-full p-1 shadow-sm gap-1">
                {(['proximity', 'emerging', 'ultimate'] as TimeHorizon[]).map((horizon) => (
                  <button
                    key={horizon}
                    type="button"
                    onClick={() => setFormItem(prev => ({ ...prev, targetHorizon: horizon }))}
                    className={`px-4 py-1.5 rounded-full transition-all duration-300 ${formItem.targetHorizon === horizon ? 'bg-accent-sage text-white shadow-md font-bold' : 'text-text-sage/20 dark:text-stone-light/10 hover:text-text-sage/40'}`}
                  >
                    <span className="text-[8px] uppercase tracking-widest font-black">{horizon}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setFormItem(prev => ({ ...prev, isHighImpact: !prev.isHighImpact }))}
                className={`flex items-center justify-between min-w-[180px] px-8 py-5 rounded-[28px] border-2 transition-all duration-300 group shadow-lg ${formItem.isHighImpact ? 'bg-accent-coral border-accent-coral text-white' : 'bg-white dark:bg-stone-dark border-secondary-sage/20 text-text-sage/30'}`}
                title="Mark this as a high-leverage move for maximum growth."
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${formItem.isHighImpact ? 'bg-white/20 border-white' : 'border-secondary-sage/40'}`}>
                   {formItem.isHighImpact && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em] flex items-center gap-2">
                  High Impact
                  <MinimalIcon icon="info" size={10} color="inherit" title="High impact items carry 2x weight in your coherence score." />
                </span>
              </button>
              
              <button
                type="button"
                onClick={() => setFormItem(prev => ({ ...prev, goalDate: prev.goalDate === 'Daily' ? new Date().toISOString().split('T')[0] : 'Daily' }))}
                className={`flex items-center justify-between min-w-[180px] px-8 py-5 rounded-[28px] border-2 transition-all duration-300 group shadow-lg ${formItem.goalDate === 'Daily' ? 'bg-[#889689] border-[#889689] text-white' : 'bg-white dark:bg-stone-dark border-secondary-sage/20 text-text-sage/30'}`}
                title="Convert to a daily recurring habit protocol."
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${formItem.goalDate === 'Daily' ? 'bg-white/20 border-white' : 'border-secondary-sage/40'}`}>
                   {formItem.goalDate === 'Daily' && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em] flex items-center gap-2">
                  Daily Protocol
                  <MinimalIcon icon="info" size={10} color="inherit" title="Daily protocols appear in your master audit HUD every day." />
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 ml-6 opacity-60">
              <MinimalIcon icon="target" size={16} title="The Vision." />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                The Vision
                <MinimalIcon icon="info" size={10} color="inherit" title="Physical result: The specific tangible outcome you intend to create." />
              </h4>
            </div>
            <textarea
              name="result"
              value={formItem.result}
              onChange={handleInputChange}
              className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:shadow-xl focus:border-accent-sage/30 outline-none resize-none transition-all text-sm font-medium leading-relaxed"
              placeholder="I intend to..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 ml-6 opacity-60">
              <MinimalIcon icon="bolt" size={16} title="Action Protocol." />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                Action Protocol
                <MinimalIcon icon="info" size={10} color="inherit" title="Kinetic anchor: The repeatable physical habit that collapses the gap between now and the result." />
              </h4>
            </div>
            <textarea
              name="action"
              value={formItem.action}
              onChange={handleInputChange}
              className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:shadow-xl focus:border-accent-sage/30 outline-none resize-none transition-all text-sm font-medium leading-relaxed"
              placeholder="The daily protocol is..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 ml-6 opacity-60">
              <MinimalIcon icon="thought" size={16} title="Mindset Alignment." />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                Mindset Alignment
                <MinimalIcon icon="info" size={10} color="inherit" title="Identity shift: The linguistic narrative you adopt as your already-achieved Future Self." />
              </h4>
            </div>
            <textarea
              name="thought"
              value={formItem.thought}
              onChange={handleInputChange}
              className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:shadow-xl focus:border-accent-sage/30 outline-none resize-none transition-all text-sm font-medium leading-relaxed"
              placeholder="I have..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-6 mr-6">
              <div className="flex items-center space-x-3 opacity-60">
                <MinimalIcon icon="feeling" size={16} title="Target Emotion." />
                <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                  Target Emotion
                  <MinimalIcon icon="info" size={10} color="inherit" title="Vibrational frequency: The feeling state that resonates with the manifestation of this intention." />
                </h4>
              </div>
              <button 
                type="button" 
                onClick={() => setShowAtlas(true)}
                className="px-4 py-1.5 bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 rounded-full text-[8px] font-black uppercase tracking-[0.2em] hover:bg-secondary-sage/20 transition-all flex items-center space-x-2 w-fit"
              >
                <span>✨ Open Atlas</span>
              </button>
            </div>
            <textarea
              name="feeling"
              value={formItem.feeling}
              onChange={handleInputChange}
              className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:shadow-xl focus:border-accent-sage/30 outline-none resize-none transition-all text-sm font-medium leading-relaxed"
              placeholder="Grateful, Abundant..."
            />
          </div>
        </div>

        {/* AFFIRMATION HUD: AI Assistance Integrated */}
        <section className="pt-12 space-y-8 px-2 border-t border-secondary-sage/10">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center space-x-4">
                 <div className="p-3 bg-accent-gold/10 rounded-2xl border border-accent-gold/20 shadow-inner">
                    <MinimalIcon icon="futureself" size={18} color="text-accent-gold" title="Identity icon." />
                 </div>
                 <div>
                    <h4 className="text-[12px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                       Affirmation Protocols
                       <MinimalIcon icon="info" size={10} color="text-accent-sage/20" title="High-frequency present-tense statements designed to anchor your new identity in your subconscious." />
                    </h4>
                    <p className="text-[9px] font-bold text-accent-gold/60 uppercase tracking-widest mt-1">Linguistic identity synchronization</p>
                 </div>
              </div>
              <button 
                type="button" 
                onClick={handleAiAffirmations}
                disabled={isGeneratingAffirmations || !formItem.result.trim()}
                className={`flex items-center space-x-4 px-10 py-4 bg-white dark:bg-stone-dark border-2 border-accent-gold/40 rounded-full shadow-lg transition-all active:scale-95 group ${isGeneratingAffirmations ? 'opacity-50' : 'animate-gold-glow'}`}
              >
                <div className={isGeneratingAffirmations ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}>
                   <MinimalIcon icon="star" size={14} color="text-accent-gold" title="AI Forge." />
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-accent-gold">
                  {isGeneratingAffirmations ? 'Synthesizing...' : 'Forge AI Affirmations'}
                </span>
              </button>
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="relative group/aff">
                   <div className="absolute -inset-1 bg-accent-gold/5 rounded-[32px] opacity-0 group-hover/aff:opacity-100 transition-opacity blur-md"></div>
                   <textarea
                     value={formItem.affirmations?.[idx] || ''}
                     onChange={(e) => {
                        const newAffs = [...(formItem.affirmations || ['', '', ''])];
                        newAffs[idx] = e.target.value;
                        setFormItem(prev => ({ ...prev, affirmations: newAffs }));
                     }}
                     className="relative w-full h-32 p-8 rounded-[32px] bg-primary-sage/30 dark:bg-black/20 border border-secondary-sage/20 focus:border-accent-gold/30 outline-none resize-none text-[11px] font-medium leading-relaxed italic text-text-sage dark:text-stone-light transition-all shadow-inner"
                     placeholder={`Anchor ${idx + 1}...`}
                   />
                </div>
              ))}
           </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8">
          <div className="space-y-6">
            <div className="flex items-center space-x-4 ml-4 opacity-50">
              <MinimalIcon icon="calendar" size={18} title="Manifestation Deadline." />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                Overall Target Date
                <MinimalIcon icon="info" size={10} color="inherit" title="The deadline for physical manifestation. Disabled if 'Daily Protocol' is active." />
              </h4>
            </div>
            <div className="bg-primary-sage/30 dark:bg-stone-dark/30 p-12 rounded-[56px] border border-secondary-sage/20 flex flex-col items-center gap-8 shadow-inner">
               <div className="w-full space-y-4 max-w-sm">
                  <label className="text-[9px] font-black uppercase tracking-[0.4em] text-text-sage/40 ml-4 text-center block">Target Manifestation Date</label>
                  <div className={`relative transition-all group ${formItem.goalDate === 'Daily' ? 'opacity-20 grayscale cursor-not-allowed' : 'opacity-100'}`}>
                    <input 
                      type="date" 
                      name="goalDate"
                      disabled={formItem.goalDate === 'Daily'}
                      value={formItem.goalDate === 'Daily' ? '' : formItem.goalDate} 
                      onChange={handleInputChange} 
                      className="w-full bg-white dark:bg-stone-dark border-2 border-secondary-sage/20 rounded-[32px] px-10 py-7 text-xl font-header font-black text-text-sage dark:text-stone-light outline-none shadow-xl focus:border-accent-sage transition-all text-center tracking-widest"
                    />
                  </div>
               </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-4 ml-4 opacity-50">
              <MinimalIcon icon="action" size={18} title="Milestone Anchors." />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] flex items-center gap-2">
                Milestone Architecture
                <MinimalIcon icon="info" size={10} color="inherit" title="Break the intention into small kinetic steps with specific deadlines." />
              </h4>
            </div>
            <div className="bg-primary-sage/30 dark:bg-stone-dark/30 p-12 rounded-[56px] border border-secondary-sage/20 flex flex-col gap-6 shadow-inner">
              <input 
                type="text" value={newMilestoneLabel} onChange={(e) => setNewMilestoneLabel(e.target.value)} 
                className="w-full bg-white dark:bg-stone-dark border border-secondary-sage/20 rounded-[28px] px-10 py-6 text-sm font-bold shadow-sm outline-none focus:border-accent-sage transition-all"
                placeholder="Draft Milestone Label..."
              />
              <input 
                type="date" value={newMilestoneDate} onChange={(e) => setNewMilestoneDate(e.target.value)}
                className="w-full bg-white dark:bg-stone-dark border border-secondary-sage/20 rounded-[28px] px-10 py-6 text-sm font-bold shadow-sm outline-none focus:border-accent-sage transition-all text-text-sage/60"
              />
              <button 
                type="button" onClick={handleAddMilestone}
                className="w-full py-7 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[32px] text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all mt-2"
              >
                Anchor Milestone
              </button>
            </div>
          </div>
        </div>

        <div className="pt-16 flex flex-col items-center gap-6">
           <button 
            type="button"
            onClick={() => handleAddItem()} 
            className="w-full max-w-xl py-10 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-full text-[14px] font-black uppercase tracking-[0.6em] shadow-[0_32px_64px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95 transition-all"
           >
             {editingId ? 'Update Master Blueprint' : 'Anchor Intention'}
           </button>
        </div>
      </section>

      {/* Manifestation Ledger */}
      <section className="space-y-10 animate-in slide-in-from-bottom-4 duration-1000 pt-20">
        <div className="px-4 flex items-center space-x-6">
          <div className="w-12 h-[1px] bg-secondary-sage/40"></div>
          <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em] flex items-center gap-3">
            Manifestation Ledger
            <MinimalIcon icon="info" size={10} color="text-accent-sage/20" title="The recorded history of your intentional architecture for this dimension." />
          </h3>
        </div>
        
        {area.items.length === 0 ? (
          <div className="py-24 text-center bg-white dark:bg-stone-dark/30 rounded-[56px] border border-dashed border-secondary-sage/40 mx-2">
            <MinimalIcon icon="target" size={48} className="opacity-10 mb-6 mx-auto" />
            <p className="text-[11px] font-black text-text-sage/20 uppercase tracking-[0.6em]">Blueprint Clear.</p>
          </div>
        ) : (
          <div className="space-y-8 mx-2">
            {area.items.map((item) => {
              const statusConfig = getStatusConfig(item.status);
              
              return (
                <div key={item.id} className="bg-white dark:bg-stone-dark p-10 sm:p-12 rounded-[56px] border border-secondary-sage/20 shadow-sm transition-all hover:shadow-xl group relative overflow-hidden">
                  <div className={`absolute top-0 left-0 bottom-0 w-2.5 ${statusConfig.color} ${statusConfig.glow}`}></div>
                  
                  <div className="flex flex-col lg:flex-row items-stretch gap-10">
                    <div className="flex-1 space-y-8 pl-6 sm:pl-8">
                       <div className="space-y-6">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between">
                             <div className="flex items-center gap-4">
                                <h4 className="text-[17px] sm:text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.05em] leading-tight max-w-3xl">{item.result}</h4>
                                {item.isHighImpact && <span className="bg-accent-coral text-white text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">High Impact</span>}
                             </div>
                             
                             <div className="flex items-center bg-stone-100/50 dark:bg-white/5 p-1 rounded-3xl border border-stone-200 dark:border-white/10 self-start sm:self-center">
                               {(['not-started', 'on-track', 'delayed', 'completed'] as ItemStatus[]).map(st => {
                                 const sc = getStatusConfig(st);
                                 const isSelected = item.status === st;
                                 return (
                                   <button 
                                     key={st}
                                     onClick={() => updateItemStatus(item.id, st)}
                                     title={sc.text}
                                     className={`p-3 rounded-2xl flex items-center justify-center transition-all duration-300 ${isSelected ? `${sc.color} ${sc.glow} shadow-lg scale-110` : 'opacity-30 hover:opacity-60 grayscale'}`}
                                   >
                                     <MinimalIcon icon={sc.icon} size={16} color={isSelected ? "text-white" : "inherit"} title={sc.text} />
                                   </button>
                                 );
                               })}
                             </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-3">
                             <div className="bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/30 rounded-full px-6 py-2 shadow-inner flex items-center gap-2">
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-text-sage/40 dark:text-stone-light/30">Target: {item.goalDate}</span>
                                <MinimalIcon icon="info" size={8} color="text-accent-sage/20" title="The temporal anchor for this intention's realization." />
                             </div>
                             <div className="bg-accent-sage/10 border border-accent-sage/30 rounded-full px-6 py-2 shadow-inner flex items-center gap-2">
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-accent-sage">{getHorizonLabel(item.targetHorizon || 'proximity')}</span>
                                <MinimalIcon icon="info" size={8} color="text-accent-sage/20" title="Trajectory horizon classification." />
                             </div>
                          </div>
                       </div>
                       
                       {/* DISPLAY AFFIRMATIONS */}
                       {item.affirmations && item.affirmations.length > 0 && item.affirmations.some(a => a.trim()) && (
                         <div className="space-y-4 py-4 px-6 bg-accent-gold/5 rounded-[32px] border border-accent-gold/10">
                            <div className="flex items-center gap-3">
                               <MinimalIcon icon="futureself" size={12} color="text-accent-gold" title="Identity Anchor." />
                               <span className="text-[9px] font-black uppercase tracking-[0.4em] text-accent-gold">Identity Anchors</span>
                               <MinimalIcon icon="info" size={10} color="text-accent-gold/40" title="Subconscious linguistic anchors active for this intention." />
                            </div>
                            <div className="flex flex-col gap-2">
                               {item.affirmations.filter(a => a.trim()).map((aff, i) => (
                                 <p key={i} className="text-[12px] font-medium text-text-sage dark:text-stone-light/80 italic leading-snug border-l-2 border-accent-gold/20 pl-4">
                                   "{aff}"
                                 </p>
                               ))}
                            </div>
                         </div>
                       )}
                       
                       <div className="border-l-2 border-secondary-sage/20 pl-6 py-1">
                          <p className="text-sm font-medium text-text-sage/50 dark:text-stone-light/40 leading-relaxed italic">{item.action}</p>
                       </div>

                       {item.milestones && item.milestones.length > 0 && (
                         <div className="space-y-4">
                            <div className="flex items-center gap-3 opacity-30">
                               <div className="w-8 h-[1px] bg-text-sage"></div>
                               <p className="text-[9px] font-black uppercase tracking-[0.4em]">Linked Milestones</p>
                               <MinimalIcon icon="info" size={10} color="inherit" title="Smaller kinetic steps required to reach the primary intention." />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {item.milestones.map(ms => {
                                const msConfig = getStatusConfig(ms.status);
                                return (
                                  <div key={ms.id} className="flex items-center justify-between p-5 bg-primary-sage/40 dark:bg-white/5 rounded-3xl border border-secondary-sage/20 group/ms">
                                    <div className="flex items-center space-x-4 flex-1 min-w-0">
                                       <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${msConfig.color} ${msConfig.glow}`}></div>
                                       <div className="truncate">
                                          <p className="text-[11px] font-black text-text-sage dark:text-stone-light uppercase tracking-wide truncate">{ms.label}</p>
                                          <p className="text-[8px] font-bold text-text-sage/30 uppercase tracking-widest">{ms.targetDate}</p>
                                       </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                         </div>
                       )}
                    </div>

                    <div className="flex flex-row lg:flex-col gap-4 justify-center pl-8 shrink-0 relative z-30">
                       <button 
                         type="button"
                         onClick={(e) => { e.stopPropagation(); handleEditItem(item); }} 
                         className="w-14 h-14 bg-white dark:bg-stone-dark rounded-full border border-secondary-sage/30 flex items-center justify-center text-text-sage/30 hover:text-accent-sage shadow-xl transition-all hover:scale-110 active:scale-95 relative z-40"
                         title="Edit record"
                       >
                         <MinimalIcon icon="edit" size={20} color="inherit" title="Modify architectural parameters." />
                       </button>
                       <button 
                         type="button"
                         onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }} 
                         className="w-14 h-14 bg-white dark:bg-stone-dark rounded-full border border-secondary-sage/30 flex items-center justify-center text-text-sage/30 hover:text-rose-500 shadow-xl transition-all hover:scale-110 active:scale-95 relative z-40"
                         title="Purge record"
                       >
                         <MinimalIcon icon="trash" size={20} color="inherit" title="Permanently delete manifestation from the ledger." />
                       </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Career Entity Modal */}
      {showEntityModal && editingEntityId && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-text-sage/60 backdrop-blur-xl" onClick={() => setShowEntityModal(false)}></div>
           <div className="relative w-full max-w-4xl h-[90vh] bg-white dark:bg-stone-dark rounded-[40px] sm:rounded-[56px] shadow-2xl border border-secondary-sage/30 overflow-hidden flex flex-col animate-in zoom-in-95">
              {(() => {
                const entity = careerEntities.find(e => e.id === editingEntityId)!;
                return (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    <header className="p-8 sm:p-12 border-b border-secondary-sage/10 flex justify-between items-center bg-white dark:bg-stone-dark">
                       <div className="space-y-4 flex-1 mr-8">
                          <div className="space-y-1">
                             <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em] flex items-center gap-2">
                               Strategic Performance Metrics
                               <MinimalIcon icon="info" size={10} color="inherit" title="Define the quantitative gauges that track your empire's kinetic progress." />
                             </p>
                             <div className="flex items-center space-x-3 group/header">
                                <input 
                                  type="text" 
                                  value={entity.name} 
                                  onChange={(e) => handleUpdateEntityName(entity.id, e.target.value)}
                                  className="text-lg sm:text-3xl font-header font-black uppercase text-text-sage dark:text-stone-light tracking-widest leading-none bg-primary-sage/40 dark:bg-white/5 border-2 border-transparent focus:border-accent-sage/50 rounded-2xl outline-none px-4 py-2 transition-all w-full max-w-md shadow-inner"
                                  placeholder="ENTITY NAME..."
                                />
                                <div className="p-2 text-accent-sage/20 group-hover/header:text-accent-sage transition-colors">
                                   <MinimalIcon icon="edit" size={18} color="inherit" />
                                </div>
                             </div>
                          </div>
                          <span className="inline-block px-4 py-1 bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 rounded-full text-[8px] font-black text-text-sage/40 uppercase tracking-widest">{entity.type} Entity</span>
                       </div>
                       <button type="button" onClick={() => setShowEntityModal(false)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 hover:scale-110 transition-all shadow-sm shrink-0"><MinimalIcon icon="close" size={24} /></button>
                    </header>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 sm:p-12 space-y-12 bg-primary-sage/10 dark:bg-black/10">
                       <div className="space-y-6">
                          {entity.metrics.growthGoals.map(goal => (
                            <div key={goal.id} className="p-8 sm:p-10 bg-white dark:bg-stone-dark rounded-[48px] border border-secondary-sage/20 flex flex-col sm:flex-row items-center gap-10 group shadow-lg hover:shadow-xl transition-all">
                               <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                  <div className="flex items-center justify-center sm:justify-start space-x-4">
                                    <p className="text-base font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{goal.label}</p>
                                    <button type="button" onClick={() => { setEditingGoalId(goal.id); setGoalForm(goal); setShowAddGoal(true); }} className="p-2 text-text-sage/20 hover:text-accent-sage transition-all"><MinimalIcon icon="edit" size={14} /></button>
                                  </div>
                               </div>
                               <div className="flex items-center space-x-6 bg-primary-sage dark:bg-black/20 p-4 rounded-3xl border border-secondary-sage/40 shadow-inner">
                                  <div className="flex items-center gap-6">
                                    <button type="button" onClick={() => {
                                       const updated = entity.metrics.growthGoals.map(g => g.id === goal.id ? { ...g, value: Math.max(0, g.value - 1) } : g);
                                       onUpdate({ ...area, careerEntities: careerEntities.map(ent => ent.id === entity.id ? { ...ent, metrics: { ...ent.metrics, growthGoals: updated } } : ent) });
                                    }} className="w-12 h-12 rounded-full border border-secondary-sage/40 bg-white dark:bg-stone-dark hover:bg-primary-sage flex items-center justify-center text-2xl transition-all active:scale-90">-</button>
                                    <span className="text-2xl font-black text-text-sage dark:text-stone-light min-w-[4rem] text-center">{goal.value}</span>
                                    <button type="button" onClick={() => {
                                       const updated = entity.metrics.growthGoals.map(g => g.id === goal.id ? { ...g, value: g.value + 1 } : g);
                                       onUpdate({ ...area, careerEntities: careerEntities.map(ent => ent.id === entity.id ? { ...ent, metrics: { ...ent.metrics, growthGoals: updated } } : ent) });
                                    }} className="w-12 h-12 rounded-full border border-secondary-sage/40 bg-white dark:bg-stone-dark hover:bg-primary-sage flex items-center justify-center text-2xl transition-all active:scale-90">+</button>
                                  </div>
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>
                  </div>
                );
              })()}
           </div>
        </div>
      )}

      {/* Atlas Modal */}
      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-text-sage/60 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
           <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-sage/10 h-[85vh] flex flex-col animate-in zoom-in-95 duration-500">
              <header className="p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row justify-between items-center gap-6">
                <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em] flex items-center gap-2">
                  Emotional Atlas
                  <MinimalIcon icon="info" size={10} color="inherit" title="Select a core vibration frequency to anchor this intention's emotional state." />
                </h3>
                <input 
                  type="text" placeholder="SEARCH FREQUENCY..." value={atlasSearch} onChange={(e) => setAtlasSearch(e.target.value)} 
                  className="bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-8 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all focus:border-accent-sage w-full sm:w-auto shadow-inner" 
                />
                <button type="button" onClick={() => setShowAtlas(false)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={20} /></button>
              </header>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar grid grid-cols-2 md:grid-cols-4 gap-4">
                {atlasEmotions.map(([name]) => (
                  <button key={name} type="button" onClick={() => { setFormItem(prev => ({ ...prev, feeling: prev.feeling ? `${prev.feeling}, ${name}` : name })); setShowAtlas(false); }} className="p-6 rounded-[24px] bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage hover:bg-accent-sage/5 transition-all text-left text-[11px] font-black uppercase tracking-widest shadow-sm hover:shadow-md">{name}</button>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default IntentionForm;
