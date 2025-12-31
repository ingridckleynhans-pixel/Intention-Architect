
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IntentionArea, IntentionItem, CategoryId, CareerEntity, CareerEntityType, Milestone, MilestoneStatus, ItemStatus, MetricGauge, MetricType, DisplayMode, TimeHorizon } from '../types';
import { EMOTION_DICTIONARY } from '../constants';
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
  
  const [renamingEntityId, setRenamingEntityId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  
  const [newMilestoneLabel, setNewMilestoneLabel] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('');

  const careerEntities = area.careerEntities || [];

  const initialFormState = useMemo((): Omit<IntentionItem, 'id'> => ({
    userId,
    result: '', thought: '', feeling: '', action: '',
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
            <MinimalIcon icon={area.icon} size={32} color="text-accent-sage" title={`${area.title} Context Icon: Represents the core focus of this manifestation dimension.`} />
          </div>
          <div>
            <h2 className="text-3xl md:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{area.title}</h2>
            <p className="text-text-sage/40 dark:text-stone-light/30 font-bold uppercase tracking-widest text-[10px] mt-1">Strategic Blueprinting HUD</p>
          </div>
        </div>

        <div className="bg-white dark:bg-stone-dark px-10 py-8 rounded-[40px] border border-accent-sage/40 shadow-2xl flex flex-col space-y-5 min-w-[340px] relative overflow-hidden animate-discovery-pulse group/cal">
           <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>
           <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center space-x-3">
                 <div className="w-1.5 h-1.5 bg-accent-sage rounded-full animate-pulse"></div>
                 <label className="text-[10px] font-black text-text-sage/60 dark:text-stone-light/60 uppercase tracking-[0.25em]">Subjective Calibration</label>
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
              <div>
                <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.5em]">Active Professional Assets</h3>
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
                              <MinimalIcon icon={entity.type === 'Business' ? 'career' : 'suit'} size={32} color="inherit" title={`${entity.type} Asset Icon: Distinguishes between commercial ventures and career-based income sources.`} />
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
                            title="Calibrate Performance Metrics"
                           >
                             <MinimalIcon icon="dashboard" size={18} color="inherit" title="Metrics Editor: Calibrate the specific growth targets for this professional asset." />
                           </button>
                           <button 
                            type="button" 
                            onClick={() => onUpdate({ ...area, careerEntities: careerEntities.filter(e => e.id !== entity.id) })} 
                            className="p-4 bg-white dark:bg-stone-dark rounded-2xl border border-secondary-sage/40 text-text-sage/20 hover:text-rose-500 shadow-md hover:scale-110 transition-all active:scale-95"
                            title="Purge Asset"
                           >
                             <MinimalIcon icon="trash" size={18} color="inherit" title="Purge Record" />
                           </button>
                        </div>
                     </div>

                     <div className="space-y-4 relative z-10">
                        {entity.metrics.growthGoals.slice(0, 3).map(goal => (
                          <div key={goal.id} className="bg-primary-sage/40 dark:bg-white/5 p-6 rounded-[32px] border border-secondary-sage/10">
                             <div className="flex justify-between items-center mb-3 px-1">
                                <p className="text-[9px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-[0.3em]">{goal.label}</p>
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
                        {entity.metrics.growthGoals.length === 0 && (
                          <div className="py-12 border-2 border-dashed border-secondary-sage/20 rounded-[40px] text-center">
                             <p className="text-[9px] font-black text-text-sage/20 uppercase tracking-[0.4em]">No metrics established</p>
                          </div>
                        )}
                     </div>
                  </div>
                ))}
              </div>
           ) : (
             <div className="mx-2 py-20 bg-white/40 dark:bg-stone-dark/30 rounded-[56px] border border-dashed border-secondary-sage/30 flex flex-col items-center justify-center space-y-6">
                <MinimalIcon icon="career" size={48} className="opacity-10" />
                <p className="text-[11px] font-black text-text-sage/20 uppercase tracking-[0.6em]">Portfolio Dimensions Clear</p>
             </div>
           )}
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
              <label className="text-[9px] font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.4em] ml-2 block md:text-right">Future Self Horizon</label>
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
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${formItem.isHighImpact ? 'bg-white/20 border-white' : 'border-secondary-sage/40'}`}>
                   {formItem.isHighImpact && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">High Impact</span>
              </button>
              
              <button
                type="button"
                onClick={() => setFormItem(prev => ({ ...prev, goalDate: prev.goalDate === 'Daily' ? new Date().toISOString().split('T')[0] : 'Daily' }))}
                className={`flex items-center justify-between min-w-[180px] px-8 py-5 rounded-[28px] border-2 transition-all duration-300 group shadow-lg ${formItem.goalDate === 'Daily' ? 'bg-[#889689] border-[#889689] text-white' : 'bg-white dark:bg-stone-dark border-secondary-sage/20 text-text-sage/30'}`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${formItem.goalDate === 'Daily' ? 'bg-white/20 border-white' : 'border-secondary-sage/40'}`}>
                   {formItem.goalDate === 'Daily' && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                </div>
                <span className="text-[9px] font-black uppercase tracking-[0.4em]">Daily Protocol</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 ml-6 opacity-60">
              <MinimalIcon icon="target" size={16} title="The Vision: Explicitly define the physical result you intend to manifest. What does success look like in detail?" />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">The Vision</h4>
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
              <MinimalIcon icon="bolt" size={16} title="Action Protocol: The specific kinetic action or habit that anchors this vision into the physical plane today." />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Action Protocol</h4>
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
              <MinimalIcon icon="thought" size={16} title="Mindset Alignment: The internal belief system or narrative your Future Self holds about this specific intention." />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Mindset Alignment</h4>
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
                <MinimalIcon icon="feeling" size={16} title="Target Emotion: The vibrational frequency or feeling state associated with the intention having already been achieved." />
                <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Target Emotion</h4>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8">
          <div className="space-y-6">
            <div className="flex items-center space-x-4 ml-4 opacity-50">
              <MinimalIcon icon="calendar" size={18} title="Manifestation Deadline: The specific date this intention is projected to reach full realization." />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Overall Target Date</h4>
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
                    {formItem.goalDate === 'Daily' && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-text-sage/40">Daily Loop Active</span>
                      </div>
                    )}
                  </div>
               </div>
               <p className="text-[9px] font-bold text-text-sage/20 dark:text-stone-light/10 uppercase tracking-[0.3em] text-center px-8 leading-relaxed">Set a specific temporal deadline for this intention or toggle Daily Protocol above.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-4 ml-4 opacity-50">
              <MinimalIcon icon="action" size={18} title="Milestone Anchors: Smaller, incremental sub-goals that provide proof of progress toward the master intention." />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Milestone Architecture</h4>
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
           {editingId && (
             <button 
              type="button"
              onClick={() => { setEditingId(null); setFormItem(initialFormState); }}
              className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 hover:text-rose-500 transition-colors"
             >
               Abort Refinement
             </button>
           )}
        </div>
      </section>

      {/* Manifestation Ledger */}
      <section className="space-y-10 animate-in slide-in-from-bottom-4 duration-1000 pt-20">
        <div className="px-4 flex items-center space-x-6">
          <div className="w-12 h-[1px] bg-secondary-sage/40"></div>
          <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em]">Manifestation Ledger</h3>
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
                             
                             {/* RE-IMPLEMENTED PREVIOUS STATUS PICKER (ICON ONLY) WITH ENHANCED TOOLTIPS */}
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
                             <div className="bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/30 rounded-full px-6 py-2 shadow-inner">
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-text-sage/40 dark:text-stone-light/30">Target: {item.goalDate}</span>
                             </div>
                             <div className="bg-accent-sage/10 border border-accent-sage/30 rounded-full px-6 py-2 shadow-inner">
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-accent-sage">{getHorizonLabel(item.targetHorizon || 'proximity')}</span>
                             </div>
                          </div>
                       </div>
                       
                       <div className="border-l-2 border-secondary-sage/20 pl-6 py-1">
                          <p className="text-sm font-medium text-text-sage/50 dark:text-stone-light/40 leading-relaxed italic">{item.action}</p>
                       </div>

                       {item.milestones && item.milestones.length > 0 && (
                         <div className="space-y-4">
                            <div className="flex items-center gap-3 opacity-30">
                               <div className="w-8 h-[1px] bg-text-sage"></div>
                               <p className="text-[9px] font-black uppercase tracking-[0.4em]">Linked Milestones</p>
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
                                    <div className="flex items-center bg-white/40 dark:bg-black/20 p-1 rounded-full border border-secondary-sage/10 ml-4 opacity-0 group-hover/ms:opacity-100 transition-opacity">
                                       {(['not-started', 'on-track', 'attention', 'completed'] as MilestoneStatus[]).map(mst => {
                                         const msc = getStatusConfig(mst);
                                         return (
                                           <button 
                                             key={mst}
                                             onClick={() => updateMilestoneStatus(item.id, ms.id, mst)}
                                             title={msc.text}
                                             className={`w-5 h-5 rounded-full transition-all ${ms.status === mst ? `${msc.color} scale-110 shadow-sm` : 'opacity-10 hover:opacity-100'}`}
                                           />
                                         );
                                       })}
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
                         title="Edit Manifestation Architecture"
                       >
                         <MinimalIcon icon="edit" size={20} color="inherit" title="Edit Record" />
                       </button>
                       <button 
                         type="button"
                         onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }} 
                         className="w-14 h-14 bg-white dark:bg-stone-dark rounded-full border border-secondary-sage/30 flex items-center justify-center text-text-sage/30 hover:text-rose-500 shadow-xl transition-all hover:scale-110 active:scale-95 relative z-40"
                         title="Purge Intention from Ledger"
                       >
                         <MinimalIcon icon="trash" size={20} color="inherit" title="Purge Record" />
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
                             <p className="text-[10px] font-black text-accent-sage uppercase tracking-[0.4em]">Strategic Performance Metrics</p>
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
                          <span className="inline-block px-4 py-1 bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 rounded-full text-[8px] font-black text-text-sage/40 uppercase tracking-widest">{entity.type} Asset</span>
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
                                  <p className="text-[10px] font-bold text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.2em]">
                                    {goal.type === 'fixed' ? `Target Anchor: ${goal.target}${goal.unit}` : `Growth Trajectory: ${goal.target}% from ${goal.baseline}${goal.unit}`}
                                  </p>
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
                               <button type="button" onClick={() => {
                                 const updated = entity.metrics.growthGoals.filter(g => g.id !== goal.id);
                                 onUpdate({ ...area, careerEntities: careerEntities.map(ent => ent.id === entity.id ? { ...ent, metrics: { ...ent.metrics, growthGoals: updated } } : ent) });
                               }} className="sm:opacity-0 group-hover:opacity-100 p-4 text-text-sage/20 hover:text-rose-500 transition-all active:scale-90"><MinimalIcon icon="trash" size={20} /></button>
                            </div>
                          ))}
                       </div>

                       {showAddGoal ? (
                         <div className="bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[56px] border-2 border-secondary-sage/40 shadow-2xl animate-in zoom-in-95 duration-500 space-y-12">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                               <div className="space-y-3">
                                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 ml-6">Metric Label</label>
                                  <input 
                                    type="text" placeholder="e.g. Attorney Partners, Annual Revenue..." 
                                    value={goalForm.label} onChange={(e) => setGoalForm({...goalForm, label: e.target.value})} 
                                    className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 text-base font-bold outline-none focus:border-accent-sage transition-all shadow-inner" 
                                  />
                               </div>
                               <div className="space-y-3">
                                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 ml-6">Display Unit</label>
                                  <input 
                                    type="text" placeholder="e.g. wins, links, %, R" 
                                    value={goalForm.unit} onChange={(e) => setGoalForm({...goalForm, unit: e.target.value})} 
                                    className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 text-base font-bold outline-none focus:border-accent-sage transition-all shadow-inner" 
                                  />
                               </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                               <button 
                                 type="button" onClick={() => setGoalForm({...goalForm, type: 'fixed'})} 
                                 className={`w-full sm:w-auto px-12 py-5 rounded-full text-[11px] font-black uppercase tracking-[0.4em] transition-all shadow-md ${goalForm.type === 'fixed' ? 'bg-accent-sage text-white scale-105' : 'bg-primary-sage dark:bg-white/5 text-text-sage/40'}`}
                               >
                                 Fixed Target
                               </button>
                               <button 
                                 type="button" onClick={() => setGoalForm({...goalForm, type: 'percentage'})} 
                                 className={`w-full sm:w-auto px-12 py-5 rounded-full text-[11px] font-black uppercase tracking-[0.4em] transition-all shadow-md ${goalForm.type === 'percentage' ? 'bg-accent-sage text-white scale-105' : 'bg-primary-sage dark:bg-white/5 text-text-sage/40'}`}
                               >
                                 Growth % Path
                               </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
                               {goalForm.type === 'percentage' && (
                                 <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 ml-6">Baseline Start</label>
                                    <input 
                                      type="number" value={goalForm.baseline} 
                                      onChange={(e) => setGoalForm({...goalForm, baseline: parseFloat(e.target.value) || 0})} 
                                      className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 text-base font-bold shadow-inner" 
                                    />
                                 </div>
                               )}
                               <div className="space-y-3">
                                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 ml-6">{goalForm.type === 'fixed' ? 'Final Target' : 'Target % Growth'}</label>
                                  <input 
                                    type="number" value={goalForm.target} 
                                    onChange={(e) => setGoalForm({...goalForm, target: parseFloat(e.target.value) || 0})} 
                                    className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 text-base font-bold shadow-inner" 
                                  />
                               </div>
                               <div className="space-y-3">
                                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 ml-6">Current Value</label>
                                  <input 
                                    type="number" value={goalForm.value} 
                                    onChange={(e) => setGoalForm({...goalForm, value: parseFloat(e.target.value) || 0})} 
                                    className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 text-base font-bold shadow-inner" 
                                  />
                               </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-10 pt-10 border-t border-secondary-sage/10">
                               <button
                                 type="button"
                                 onClick={() => setGoalForm(prev => ({ ...prev, isHighImpact: !prev.isHighImpact }))}
                                 className={`flex items-center space-x-6 px-10 py-6 rounded-full border-2 transition-all w-full sm:w-auto shadow-xl ${goalForm.isHighImpact ? 'bg-accent-coral border-accent-coral text-white' : 'bg-primary-sage dark:bg-white/5 border-secondary-sage/40 text-text-sage/40'}`}
                               >
                                 <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${goalForm.isHighImpact ? 'bg-white/20 border-white' : 'border-secondary-sage/60'}`}>
                                   {goalForm.isHighImpact && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                                 </div>
                                 <span className="text-[11px] font-black uppercase tracking-[0.4em]">High Impact Asset</span>
                               </button>

                               <div className="flex items-center gap-8 w-full sm:w-auto justify-end">
                                  <button type="button" onClick={() => { setShowAddGoal(false); setEditingGoalId(null); setGoalForm(initialGoalForm); }} className="text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40 hover:text-rose-500 transition-colors">CANCEL</button>
                                  <button type="button" onClick={() => handleSaveGoal(entity.id)} className="bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] px-16 py-7 rounded-full text-[12px] font-black uppercase tracking-[0.5em] shadow-[0_24px_48px_rgba(0,0,0,0.2)] hover:scale-105 active:scale-95 transition-all">SAVE GOAL</button>
                               </div>
                            </div>
                         </div>
                       ) : (
                         <button type="button" onClick={() => setShowAddGoal(true)} className="w-full py-16 sm:py-24 border-2 border-dashed border-secondary-sage/30 rounded-[56px] text-[14px] font-black uppercase tracking-[0.6em] text-accent-sage hover:bg-accent-sage/5 hover:border-accent-sage/60 transition-all flex flex-col items-center justify-center gap-6 shadow-sm">
                           <div className="p-6 bg-accent-sage/10 rounded-3xl"><MinimalIcon icon="bolt" size={40} color="inherit" /></div>
                           <span>Initialize Performance Matrix</span>
                         </button>
                       )}
                    </div>
                    
                    <footer className="p-10 sm:p-14 border-t border-secondary-sage/10 bg-white dark:bg-stone-dark">
                       <button type="button" onClick={() => setShowEntityModal(false)} className="w-full py-8 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-full uppercase text-[12px] font-black tracking-[0.6em] shadow-[0_32px_64px_rgba(0,0,0,0.3)] hover:scale-[1.01] active:scale-95 transition-all">
                         COMPLETE PROFESSIONAL CALIBRATION
                       </button>
                    </footer>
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
                <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em]">Emotional Atlas</h3>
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
