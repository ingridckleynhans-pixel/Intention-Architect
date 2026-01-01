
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

  const renderFeelingTooltipTags = (feelingStr: string) => {
    if (!feelingStr) return null;
    return feelingStr.split(',').map((f, idx) => {
      const trimmed = f.trim();
      const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
      const def = EMOTION_DICTIONARY[capitalized] || EMOTION_DICTIONARY[trimmed] || 'Architectural resonance.';
      return (
        <span key={idx} title={def} className="cursor-help hover:text-accent-sage underline decoration-dotted decoration-accent-sage/30 transition-colors">
          {trimmed}{idx < feelingStr.split(',').length - 1 ? ', ' : ''}
        </span>
      );
    });
  };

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

      {/* Professional Assets Omitted for brevity... Section */}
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
                     </div>
                  </div>
                ))}
              </div>
           ) : null}
        </section>
      )}

      {/* BLUEPRINT FORM Section */}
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
                 <MinimalIcon icon="info" size={10} color="text-accent-sage/30" title="Target temporal distance." />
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
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 ml-6 opacity-60">
              <MinimalIcon icon="target" size={16} title="The Vision." />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">The Vision</h4>
            </div>
            <textarea
              name="result" value={formItem.result} onChange={handleInputChange}
              className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:shadow-xl focus:border-accent-sage/30 outline-none resize-none transition-all text-sm font-medium"
              placeholder="I intend to..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-6 mr-6">
              <div className="flex items-center space-x-3 opacity-60">
                <MinimalIcon icon="feeling" size={16} title="Target Emotion." />
                <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Target Emotion</h4>
              </div>
              <button type="button" onClick={() => setShowAtlas(true)} className="px-4 py-1.5 bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 rounded-full text-[8px] font-black uppercase tracking-[0.2em] hover:bg-secondary-sage/20 transition-all flex items-center space-x-2">
                <span>✨ Atlas</span>
              </button>
            </div>
            <textarea
              name="feeling" value={formItem.feeling} onChange={handleInputChange}
              className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:shadow-xl focus:border-accent-sage/30 outline-none resize-none transition-all text-sm font-medium"
              placeholder="Enter feelings with comma separation for definitions..."
            />
          </div>
        </div>
        
        <div className="pt-16 flex flex-col items-center gap-6">
           <button 
            type="button" onClick={() => handleAddItem()} 
            className="w-full max-w-xl py-10 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-full text-[14px] font-black uppercase tracking-[0.6em] shadow-xl hover:scale-105 active:scale-95 transition-all"
           >
             {editingId ? 'Update Master Blueprint' : 'Anchor Intention'}
           </button>
        </div>
      </section>

      {/* Manifestation Ledger Section */}
      <section className="space-y-10 animate-in slide-in-from-bottom-4 duration-1000 pt-20">
        <div className="px-4 flex items-center space-x-6">
          <div className="w-12 h-[1px] bg-secondary-sage/40"></div>
          <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em]">Manifestation Ledger</h3>
        </div>
        
        {area.items.length === 0 ? (
          <div className="py-24 text-center bg-white dark:bg-stone-dark/30 rounded-[56px] border border-dashed border-secondary-sage/40 mx-2">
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
                                <h4 className="text-[17px] sm:text-xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.05em] leading-tight">{item.result}</h4>
                                {item.isHighImpact && <span className="bg-accent-coral text-white text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">High Impact</span>}
                             </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                             <div className="bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/30 rounded-full px-6 py-2 shadow-inner flex items-center gap-2">
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-text-sage/40">Target: {item.goalDate}</span>
                             </div>
                             <div className="bg-accent-sage/10 border border-accent-sage/30 rounded-full px-6 py-2 shadow-inner flex items-center gap-2">
                                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-accent-sage">{getHorizonLabel(item.targetHorizon || 'proximity')}</span>
                             </div>
                          </div>
                       </div>
                       
                       <div className="space-y-2">
                          <p className="text-[10px] font-black uppercase tracking-widest text-text-sage/30">Target Vibration</p>
                          <p className="text-sm font-medium text-text-sage dark:text-stone-light/80 leading-relaxed italic">
                            {renderFeelingTooltipTags(item.feeling)}
                          </p>
                       </div>
                    </div>

                    <div className="flex flex-row lg:flex-col gap-4 justify-center pl-8 shrink-0 relative z-30">
                       <button type="button" onClick={() => handleEditItem(item)} className="w-14 h-14 bg-white dark:bg-stone-dark rounded-full border border-secondary-sage/30 flex items-center justify-center text-text-sage/30 hover:text-accent-sage shadow-xl transition-all hover:scale-110 active:scale-95">
                         <MinimalIcon icon="edit" size={20} color="inherit" />
                       </button>
                       <button type="button" onClick={() => handleDeleteItem(item.id)} className="w-14 h-14 bg-white dark:bg-stone-dark rounded-full border border-secondary-sage/30 flex items-center justify-center text-text-sage/30 hover:text-rose-500 shadow-xl transition-all hover:scale-110 active:scale-95">
                         <MinimalIcon icon="trash" size={20} color="inherit" />
                       </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Atlas Modal */}
      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-text-sage/60 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
           <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-sage/10 h-[85vh] flex flex-col animate-in zoom-in-95">
              <header className="p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row justify-between items-center gap-6">
                <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em]">Emotional Atlas</h3>
                <input type="text" placeholder="SEARCH..." value={atlasSearch} onChange={(e) => setAtlasSearch(e.target.value)} className="bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-8 py-3 text-[10px] outline-none w-full sm:w-auto shadow-inner" />
                <button type="button" onClick={() => setShowAtlas(false)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={20} /></button>
              </header>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar grid grid-cols-2 md:grid-cols-4 gap-4">
                {atlasEmotions.map(([name, definition]) => (
                  <button key={name} title={definition} type="button" onClick={() => { setFormItem(prev => ({ ...prev, feeling: prev.feeling ? `${prev.feeling}, ${name}` : name })); setShowAtlas(false); }} className="p-6 rounded-[24px] bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage hover:bg-accent-sage/5 transition-all text-left text-[11px] font-black uppercase tracking-widest shadow-sm">{name}</button>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default IntentionForm;
