
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IntentionArea, IntentionItem, CategoryId, Milestone, MilestoneStatus, ItemStatus, TimeHorizon } from '../types';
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
      return { color: 'bg-stone-300 dark:bg-stone-700', icon: 'dashboard' };
    case 'on-track': 
      return { color: 'bg-[#43C287]', icon: 'bolt' }; 
    case 'attention': 
    case 'delayed': 
      return { color: 'bg-[#E28B85]', icon: 'info' }; 
    case 'completed': 
      return { color: 'bg-[#5B8FF9]', icon: 'check' }; 
    default: 
      return { color: 'bg-secondary-sage', icon: 'target' };
  }
};

const IntentionForm: React.FC<IntentionFormProps> = ({ area, onUpdate, userId }) => {
  const formRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAtlas, setShowAtlas] = useState(false);
  const [atlasSearch, setAtlasSearch] = useState('');
  const [isGeneratingAffirmations, setIsGeneratingAffirmations] = useState(false);
  
  const [milestoneLabel, setMilestoneLabel] = useState('');
  const [milestoneDate, setMilestoneDate] = useState('');

  const initialFormState = useMemo((): Omit<IntentionItem, 'id'> => ({
    userId,
    result: '', 
    action: '', 
    thought: '', 
    feeling: '',
    affirmations: ['', '', ''],
    targetHorizon: 'proximity' as TimeHorizon, 
    status: 'on-track' as ItemStatus, 
    goalDate: new Date().toISOString().split('T')[0], 
    dailyCompletions: [], 
    completedDate: '', 
    milestones: [], 
    isHighImpact: false
  }), [userId]);

  const [formItem, setFormItem] = useState<Omit<IntentionItem, 'id'>>(initialFormState);

  useEffect(() => {
    setEditingId(null);
    setFormItem(initialFormState);
  }, [area.id, initialFormState]); 

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormItem(prev => ({ ...prev, [name]: value }));
  };

  const handleAffirmationChange = (index: number, value: string) => {
    const newAffs = [...(formItem.affirmations || ['', '', ''])];
    newAffs[index] = value;
    setFormItem(prev => ({ ...prev, affirmations: newAffs }));
  };

  const handleAiAffirmations = async () => {
    if (!formItem.result.trim()) return;
    setIsGeneratingAffirmations(true);
    try {
      const generated = await generateAffirmationsForItem(formItem);
      // Ensure we have at least 3
      const padded = [...generated, '', '', ''].slice(0, 3);
      setFormItem(prev => ({ ...prev, affirmations: padded }));
    } finally {
      setIsGeneratingAffirmations(false);
    }
  };

  const handleAddMilestone = () => {
    if (!milestoneLabel.trim() || !milestoneDate) return;
    const newMilestone: Milestone = {
      id: Date.now().toString(),
      label: milestoneLabel,
      targetDate: milestoneDate,
      status: 'on-track'
    };
    setFormItem(prev => ({
      ...prev,
      milestones: [...(prev.milestones || []), newMilestone]
    }));
    setMilestoneLabel('');
    setMilestoneDate('');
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
    setFormItem({ ...item, affirmations: item.affirmations?.length ? item.affirmations : ['', '', ''] });
    if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Define handleDeleteItem to remove an intention from the area's items.
  const handleDeleteItem = (id: string) => {
    const updatedItems = area.items.filter(item => item.id !== id);
    onUpdate({ ...area, items: updatedItems });
  };

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) => 
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

  return (
    <div className="space-y-16 pb-32 animate-in fade-in duration-500 max-w-6xl mx-auto px-4">
      {/* HUD Header */}
      <header className="flex flex-col md:flex-row items-center justify-between gap-12 pt-8">
        <div className="flex items-center space-x-8">
          <div className="p-5 bg-white dark:bg-stone-dark rounded-[32px] border border-accent-sage/20 shadow-xl">
            <MinimalIcon icon={area.icon} size={40} color="text-accent-sage" />
          </div>
          <div>
            <h2 className="text-4xl md:text-6xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tight leading-none">
              {area.title}
            </h2>
            <p className="text-text-sage/40 dark:text-stone-light/30 font-black uppercase tracking-[0.5em] text-[10px] mt-2">Strategic Blueprinting HUD</p>
          </div>
        </div>

        <div className="bg-white dark:bg-stone-dark px-12 py-10 rounded-[48px] border border-secondary-sage/40 shadow-2xl flex flex-col space-y-4 min-w-[380px] relative overflow-hidden group">
           <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>
           <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center space-x-3">
                 <div className="w-2 h-2 bg-text-sage dark:bg-stone-light rounded-full"></div>
                 <label className="text-[11px] font-black text-text-sage/60 dark:text-stone-light/60 uppercase tracking-[0.4em]">Subjective Calibration</label>
              </div>
              <div className="bg-text-sage dark:bg-stone-light px-5 py-2 rounded-2xl shadow-lg">
                 <span className="text-sm font-black text-white dark:text-text-sage font-mono">{area.alignmentScore}%</span>
              </div>
           </div>
           <div className="relative pt-4 px-2 z-10">
              <input 
                 type="range" 
                 min="0" 
                 max="100" 
                 value={area.alignmentScore} 
                 onChange={(e) => onUpdate({ ...area, alignmentScore: parseInt(e.target.value) })} 
                 className="w-full h-1.5 bg-secondary-sage/30 dark:bg-white/5 rounded-full appearance-none cursor-pointer accent-accent-sage"
              />
           </div>
           <p className="text-[9px] font-black text-text-sage/20 uppercase tracking-[0.5em] text-center pt-2">Trajectory Alignment Protocol</p>
        </div>
      </header>

      {/* BLUEPRINT FORM */}
      <section ref={formRef} className="space-y-16 pt-12">
        <div className="flex flex-col items-center justify-center space-y-6">
           <p className="text-[10px] font-black text-text-sage/30 uppercase tracking-[0.6em]">Future Self Horizon</p>
           <div className="flex items-center bg-white dark:bg-stone-dark border border-secondary-sage/40 rounded-full p-2 shadow-xl gap-2">
              {(['proximity', 'emerging', 'ultimate'] as TimeHorizon[]).map((horizon) => (
                <button
                  key={horizon}
                  type="button"
                  onClick={() => setFormItem(prev => ({ ...prev, targetHorizon: horizon }))}
                  className={`px-8 py-2.5 rounded-full transition-all duration-500 ${formItem.targetHorizon === horizon ? 'bg-text-sage dark:bg-stone-light text-white dark:text-text-sage shadow-lg font-black' : 'text-text-sage/30 hover:text-text-sage'}`}
                >
                  <span className="text-[10px] uppercase tracking-widest font-black">{horizon}</span>
                </button>
              ))}
           </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 px-2 border-b border-secondary-sage/20 pb-8">
           <div className="flex items-center space-x-8">
              <div className="w-20 h-[1.5px] bg-secondary-sage/40"></div>
              <h3 className="text-[16px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.8em]">New Manifestation</h3>
           </div>
           <div className="flex items-center gap-6">
              <label className="flex items-center gap-4 cursor-pointer group">
                 <input type="checkbox" checked={formItem.isHighImpact} onChange={e => setFormItem({...formItem, isHighImpact: e.target.checked})} className="hidden" />
                 <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${formItem.isHighImpact ? 'bg-accent-coral border-accent-coral text-white' : 'border-secondary-sage/40'}`}>
                    <MinimalIcon icon="bolt" size={16} color="inherit" />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/40 group-hover:text-text-sage">High Impact</span>
              </label>
              <div className="px-6 py-2.5 bg-primary-sage/60 dark:bg-white/5 rounded-full border border-secondary-sage/40">
                 <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/40">Daily Protocol</span>
              </div>
           </div>
        </div>

        {/* Vision & Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="flex items-center space-x-4 ml-6 opacity-40">
              <MinimalIcon icon="spiritual" size={18} />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">The Vision</h4>
            </div>
            <textarea
              name="result" value={formItem.result} onChange={handleInputChange}
              className="w-full h-44 p-10 rounded-[48px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-xl focus:border-secondary-sage outline-none resize-none transition-all text-base font-medium"
              placeholder="I intend to..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4 ml-6 opacity-40">
              <MinimalIcon icon="bolt" size={18} />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Action Protocol</h4>
            </div>
            <textarea
              name="action" value={formItem.action} onChange={handleInputChange}
              className="w-full h-44 p-10 rounded-[48px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-xl focus:border-secondary-sage outline-none resize-none transition-all text-base font-medium"
              placeholder="The daily protocol is..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4 ml-6 opacity-40">
              <MinimalIcon icon="feeling" size={18} />
              <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Mindset Alignment</h4>
            </div>
            <textarea
              name="thought" value={formItem.thought} onChange={handleInputChange}
              className="w-full h-44 p-10 rounded-[48px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-xl focus:border-secondary-sage outline-none resize-none transition-all text-base font-medium"
              placeholder="I have..."
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 ml-6 mr-10">
              <div className="flex items-center space-x-4 opacity-40">
                <MinimalIcon icon="target" size={18} />
                <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Target Emotion</h4>
              </div>
              <button type="button" onClick={() => setShowAtlas(true)} className="flex items-center gap-3 px-5 py-1.5 bg-primary-sage/60 dark:bg-white/5 border border-accent-gold/20 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-accent-gold hover:bg-accent-gold/10 transition-all">
                <MinimalIcon icon="star" size={12} color="inherit" />
                <span>Open Atlas</span>
              </button>
            </div>
            <textarea
              name="feeling" value={formItem.feeling} onChange={handleInputChange}
              className="w-full h-44 p-10 rounded-[48px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-xl focus:border-secondary-sage outline-none resize-none transition-all text-base font-medium"
              placeholder="Grateful, Abundant..."
            />
          </div>
        </div>

        {/* AFFIRMATION PROTOCOLS */}
        <section className="space-y-8 bg-[#FDFBF7] dark:bg-black/20 p-12 sm:p-20 rounded-[64px] border border-accent-gold/20 shadow-inner">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-4">
              <div className="flex items-center space-x-6">
                 <div className="p-4 bg-accent-gold/10 rounded-[24px] shadow-lg border border-accent-gold/10">
                    <MinimalIcon icon="star" size={24} color="text-accent-gold" />
                 </div>
                 <div>
                   <h4 className="text-sm font-header font-black uppercase tracking-[0.4em] text-text-sage dark:text-stone-light">Affirmation Protocols</h4>
                   <p className="text-[10px] font-black text-accent-gold/50 uppercase tracking-[0.5em] mt-1">Linguistic Identity Synchronization</p>
                 </div>
              </div>
              <button 
                type="button" 
                onClick={handleAiAffirmations} 
                disabled={isGeneratingAffirmations || !formItem.result.trim()}
                className="group flex items-center gap-4 px-12 py-5 bg-white dark:bg-stone-dark text-accent-gold border-2 border-accent-gold/40 rounded-full text-[11px] font-black uppercase tracking-[0.4em] shadow-xl hover:bg-accent-gold hover:text-white transition-all disabled:opacity-50"
              >
                <MinimalIcon icon="star" size={16} color="inherit" className="group-hover:rotate-12 transition-transform" />
                <span>Forge AI Affirmations</span>
              </button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-4">
                  <textarea 
                    value={formItem.affirmations?.[i] || ''} 
                    onChange={e => handleAffirmationChange(i, e.target.value)}
                    placeholder={`Anchor ${i + 1}...`}
                    className="w-full h-32 p-8 rounded-[32px] bg-white dark:bg-stone-dark border border-secondary-sage/10 text-[13px] font-medium leading-relaxed italic outline-none focus:border-accent-gold/30 shadow-sm resize-none"
                  />
                </div>
              ))}
           </div>
        </section>

        {/* Date and Milestones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
           <div className="space-y-8">
              <div className="flex items-center space-x-6 ml-4 opacity-40">
                <MinimalIcon icon="calendar" size={18} />
                <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Overall Target Date</h4>
              </div>
              <div className="bg-white dark:bg-stone-dark p-12 rounded-[56px] border border-secondary-sage/10 shadow-xl flex items-center justify-center">
                 <input 
                   type="date" name="goalDate" value={formItem.goalDate} onChange={handleInputChange}
                   className="bg-primary-sage/40 dark:bg-black/20 px-12 py-6 rounded-full text-lg font-black tracking-widest outline-none border border-secondary-sage/10 text-center"
                 />
              </div>
           </div>

           <div className="space-y-8">
              <div className="flex items-center space-x-6 ml-4 opacity-40">
                <MinimalIcon icon="career" size={18} />
                <h4 className="text-[11px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em]">Milestone Architecture</h4>
              </div>
              <div className="bg-white dark:bg-stone-dark p-12 rounded-[56px] border border-secondary-sage/10 shadow-xl space-y-6">
                 <input 
                    value={milestoneLabel} onChange={e => setMilestoneLabel(e.target.value)}
                    placeholder="Draft Milestone Label..." 
                    className="w-full bg-primary-sage/40 dark:bg-black/20 px-8 py-5 rounded-[24px] text-sm font-bold outline-none border border-secondary-sage/10" 
                 />
                 <input 
                    type="date" value={milestoneDate} onChange={e => setMilestoneDate(e.target.value)}
                    className="w-full bg-primary-sage/40 dark:bg-black/20 px-8 py-5 rounded-[24px] text-sm font-bold outline-none border border-secondary-sage/10" 
                 />
                 <button 
                   onClick={handleAddMilestone}
                   className="w-full py-6 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[32px] text-[11px] font-black uppercase tracking-[0.4em] shadow-lg hover:scale-[1.02] active:scale-95 transition-all"
                 >
                   Anchor Milestone
                 </button>
              </div>
           </div>
        </div>
        
        <div className="pt-20 flex justify-center pb-20">
           <button 
            type="button" onClick={() => handleAddItem()} 
            className="w-full max-w-2xl py-10 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[48px] text-[15px] font-black uppercase tracking-[0.6em] shadow-[0_48px_96px_rgba(0,0,0,0.15)] hover:scale-105 active:scale-95 transition-all"
           >
             {editingId ? 'Update Master Blueprint' : 'Anchor Intention'}
           </button>
        </div>
      </section>

      {/* Manifestation Ledger Section */}
      <section className="space-y-12 pt-24 border-t-2 border-secondary-sage/10">
        <div className="px-4 flex items-center space-x-8">
          <div className="w-20 h-[1.5px] bg-secondary-sage/40"></div>
          <h3 className="text-lg font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em]">Manifestation Ledger</h3>
        </div>
        
        {area.items.length === 0 ? (
          <div className="py-32 text-center bg-white dark:bg-stone-dark/30 rounded-[64px] border-3 border-dashed border-secondary-sage/40 px-6">
            <p className="text-xl font-black text-text-sage/10 uppercase tracking-[0.6em]">Architecture Ledger Clear.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {area.items.map((item) => {
              const statusConfig = getStatusConfig(item.status);
              return (
                <div key={item.id} className="bg-white dark:bg-stone-dark p-12 sm:p-16 rounded-[64px] border border-secondary-sage/20 shadow-sm transition-all hover:shadow-2xl group relative overflow-hidden">
                  <div className={`absolute top-0 left-0 bottom-0 w-3 ${statusConfig.color}`}></div>
                  
                  <div className="flex flex-col lg:flex-row items-start gap-16">
                    <div className="flex-1 space-y-10 pl-6">
                       <div className="space-y-6">
                          <div className="flex items-center gap-4">
                             <div className="bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/30 rounded-full px-6 py-2">
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/30">{item.targetHorizon} Horizon</span>
                             </div>
                             {item.isHighImpact && <span className="text-accent-coral text-xl animate-pulse">★</span>}
                          </div>
                          <h4 className="text-3xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase leading-tight tracking-tight">{item.result}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                             <div className="space-y-2">
                                <p className="text-[9px] font-black uppercase tracking-widest text-text-sage/30">Protocol</p>
                                <p className="text-sm font-medium opacity-70 italic">"{item.action}"</p>
                             </div>
                             <div className="space-y-2">
                                <p className="text-[9px] font-black uppercase tracking-widest text-text-sage/30">Resonance</p>
                                <p className="text-sm font-medium opacity-70 italic">"{item.feeling}"</p>
                             </div>
                          </div>
                       </div>
                       
                       {item.affirmations && item.affirmations.some(a => a.trim()) && (
                         <div className="pt-8 border-t border-secondary-sage/10 space-y-4">
                            <p className="text-[8px] font-black uppercase tracking-[0.5em] text-accent-gold/60">Active Identity Synchronizations</p>
                            <div className="flex flex-col gap-3">
                               {item.affirmations.filter(a => a.trim()).map((a, i) => (
                                 <p key={i} className="text-[13px] font-medium italic text-text-sage/60 dark:text-stone-light/50 border-l-2 border-accent-gold/10 pl-6 py-1">"{a}"</p>
                               ))}
                            </div>
                         </div>
                       )}

                       {item.milestones && item.milestones.length > 0 && (
                          <div className="pt-8 space-y-4">
                             <p className="text-[8px] font-black uppercase tracking-[0.5em] text-text-sage/30">Milestones Architecture</p>
                             <div className="flex flex-wrap gap-4">
                                {item.milestones.map(m => (
                                   <div key={m.id} className="bg-primary-sage/40 dark:bg-white/5 border border-secondary-sage/20 rounded-2xl px-6 py-3 flex items-center gap-4">
                                      <div className={`w-2 h-2 rounded-full ${getStatusConfig(m.status).color}`}></div>
                                      <span className="text-[11px] font-bold text-text-sage/60">{m.label}</span>
                                      <span className="text-[9px] font-black opacity-20">{new Date(m.targetDate).toLocaleDateString()}</span>
                                   </div>
                                ))}
                             </div>
                          </div>
                       )}
                    </div>

                    <div className="flex flex-row lg:flex-col gap-4 shrink-0 pr-4">
                       <button onClick={() => handleEditItem(item)} className="p-6 bg-primary-sage/60 dark:bg-white/5 rounded-3xl text-text-sage/30 hover:text-accent-sage transition-all hover:scale-110 active:scale-95">
                         <MinimalIcon icon="edit" size={24} />
                       </button>
                       <button onClick={() => handleDeleteItem(item.id)} className="p-6 bg-primary-sage/60 dark:bg-white/5 rounded-3xl text-text-sage/30 hover:text-accent-coral transition-all hover:scale-110 active:scale-95">
                         <MinimalIcon icon="trash" size={24} />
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
                    const current = formItem.feeling;
                    const next = current ? `${current}, ${name}` : name;
                    setFormItem(prev => ({ ...prev, feeling: next }));
                    setShowAtlas(false);
                  }} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage text-left text-[10px] font-black uppercase tracking-widest">{name}</button>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default IntentionForm;
