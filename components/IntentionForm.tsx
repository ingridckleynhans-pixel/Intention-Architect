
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
  const [isGeneratingAffirmations, setIsGeneratingAffirmations] = useState(false);
  
  const [renamingEntityId, setRenamingEntityId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  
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
            <MinimalIcon icon={area.icon} size={32} color="text-accent-sage" />
          </div>
          <div>
            <h2 className="text-3xl md:text-5xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight">{area.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-text-sage/40 dark:text-stone-light/30 font-bold uppercase tracking-widest text-[10px]">Strategic Blueprinting HUD</p>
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

      {/* Professional Assets Section Omitted for brevity... */}

      {/* BLUEPRINT FORM Section */}
      <section ref={formRef} className="space-y-12 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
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
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 ml-6 opacity-60">
              <MinimalIcon icon="target" size={16} />
              <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">The Vision</h4>
            </div>
            <textarea
              name="result" value={formItem.result} onChange={handleInputChange}
              className="w-full h-40 p-8 rounded-[40px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:border-accent-sage/30 outline-none resize-none transition-all text-sm"
              placeholder="I intend to..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-6 mr-6">
              <div className="flex items-center space-x-3 opacity-60">
                <MinimalIcon icon="feeling" size={16} />
                <h4 className="text-[10px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Target Emotion</h4>
              </div>
              <button type="button" onClick={() => setShowAtlas(true)} className="px-4 py-1.5 bg-primary-sage dark:bg-white/5 border border-secondary-sage/40 rounded-full text-[8px] font-black uppercase tracking-[0.2em] hover:bg-secondary-sage/20 transition-all">
                <span>✨ Atlas</span>
              </button>
            </div>
            <textarea
              name="feeling" value={formItem.feeling} onChange={handleInputChange}
              className="w-full h-40 p-8 rounded-[40px] bg-white dark:bg-stone-dark border border-secondary-sage/20 shadow-sm focus:border-accent-sage/30 outline-none resize-none transition-all text-sm"
              placeholder="Enter feelings..."
            />
          </div>
        </div>

        {/* AFFIRMATION BUILDER */}
        <div className="bg-primary-sage dark:bg-black/20 p-8 rounded-[40px] border border-secondary-sage/40 space-y-8">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                 <div className="p-3 bg-accent-gold/10 rounded-2xl"><MinimalIcon icon="bolt" size={20} color="text-accent-gold" /></div>
                 <div>
                   <h4 className="text-xs font-black uppercase tracking-widest text-text-sage dark:text-stone-light">Identity Recalibration (Affirmations)</h4>
                   <p className="text-[9px] font-bold text-text-sage/40 dark:text-stone-light/40 uppercase tracking-widest">AI Generated Mantras</p>
                 </div>
              </div>
              <button 
                type="button" 
                onClick={handleAiAffirmations} 
                disabled={isGeneratingAffirmations || !formItem.result.trim()}
                className="px-10 py-4 bg-accent-gold text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-105 transition-all disabled:opacity-50"
              >
                {isGeneratingAffirmations ? 'Analyzing Identity...' : 'GENERATE AFFIRMATIONS'}
              </button>
           </div>
           
           {formItem.affirmations && formItem.affirmations.length > 0 && (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {formItem.affirmations.map((aff, i) => (
                  <div key={i} className="bg-white dark:bg-stone-dark p-6 rounded-3xl border border-accent-gold/20 italic text-[11px] font-medium leading-relaxed">
                     "{aff}"
                  </div>
                ))}
             </div>
           )}
        </div>
        
        <div className="pt-8 flex justify-center">
           <button 
            type="button" onClick={() => handleAddItem()} 
            className="w-full max-w-xl py-8 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-full text-[12px] font-black uppercase tracking-[0.6em] shadow-xl hover:scale-105 active:scale-95 transition-all"
           >
             {editingId ? 'Update Master Blueprint' : 'Anchor Intention'}
           </button>
        </div>
      </section>

      {/* Manifestation Ledger Section */}
      <section className="space-y-10 pt-20">
        <div className="px-4 flex items-center space-x-6">
          <div className="w-12 h-[1px] bg-secondary-sage/40"></div>
          <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em]">Manifestation Ledger</h3>
        </div>
        
        {area.items.length === 0 ? (
          <div className="py-24 text-center bg-white dark:bg-stone-dark/30 rounded-[56px] border border-dashed border-secondary-sage/40">
            <p className="text-[11px] font-black text-text-sage/20 uppercase tracking-[0.6em]">Blueprint Clear.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {area.items.map((item) => {
              const statusConfig = getStatusConfig(item.status);
              return (
                <div key={item.id} className="bg-white dark:bg-stone-dark p-8 sm:p-10 rounded-[48px] border border-secondary-sage/20 shadow-sm transition-all hover:shadow-xl group relative overflow-hidden">
                  <div className={`absolute top-0 left-0 bottom-0 w-2 ${statusConfig.color}`}></div>
                  
                  <div className="flex flex-col lg:flex-row items-start gap-8">
                    <div className="flex-1 space-y-6 pl-4">
                       <div className="space-y-4">
                          <h4 className="text-lg font-header font-black text-text-sage dark:text-stone-light uppercase leading-tight">{item.result}</h4>
                          <div className="flex flex-wrap items-center gap-3">
                             <div className="bg-accent-sage/10 border border-accent-sage/30 rounded-full px-5 py-1.5 flex items-center gap-2">
                                <span className="text-[8px] font-black uppercase tracking-[0.25em] text-accent-sage">{getHorizonLabel(item.targetHorizon || 'proximity')}</span>
                             </div>
                             <div className="bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/30 rounded-full px-5 py-1.5 flex items-center gap-2 cursor-help">
                                <span className="text-[8px] font-black uppercase tracking-[0.25em] text-text-sage/40 italic">{renderFeelingTooltipTags(item.feeling)}</span>
                             </div>
                          </div>
                       </div>
                       
                       {item.affirmations && item.affirmations.length > 0 && (
                         <div className="pt-4 border-t border-secondary-sage/10 space-y-2">
                            <p className="text-[7px] font-black uppercase tracking-[0.4em] text-accent-gold/40">Active Recalibrations</p>
                            <div className="flex flex-col gap-2">
                               {item.affirmations.map((a, i) => (
                                 <p key={i} className="text-[10px] italic text-text-sage/60 dark:text-stone-light/50">"{a}"</p>
                               ))}
                            </div>
                         </div>
                       )}
                    </div>

                    <div className="flex flex-row lg:flex-col gap-3 shrink-0">
                       <button onClick={() => handleEditItem(item)} className="p-4 bg-primary-sage dark:bg-white/5 rounded-2xl text-text-sage/30 hover:text-accent-sage transition-all">
                         <MinimalIcon icon="edit" size={18} />
                       </button>
                       <button onClick={() => handleDeleteItem(item.id)} className="p-4 bg-primary-sage dark:bg-white/5 rounded-2xl text-text-sage/30 hover:text-rose-500 transition-all">
                         <MinimalIcon icon="trash" size={18} />
                       </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Atlas Modal Omitted... */}
    </div>
  );
};

export default IntentionForm;
