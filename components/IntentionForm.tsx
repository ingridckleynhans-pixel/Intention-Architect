
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IntentionArea, IntentionItem, CategoryId, Milestone, MilestoneStatus, ItemStatus, TimeHorizon, CareerEntity, CareerEntityType, MetricGauge, MetricType, DisplayMode } from '../types';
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
  
  // Career Architecture States
  const [showEntityForm, setShowEntityForm] = useState(false);
  const [entityName, setEntityName] = useState('');
  const [entityType, setEntityType] = useState<CareerEntityType>('Business');
  const [metricLabel, setMetricLabel] = useState('');
  const [metricTarget, setMetricTarget] = useState(0);
  const [metricUnit, setMetricUnit] = useState('');
  const [metricType, setMetricType] = useState<MetricType>('fixed');
  const [viewingMetricsId, setViewingMetricsId] = useState<string | null>(null);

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
    goalDate: 'Daily', 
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

  const handleDeleteItem = (id: string) => {
    const updatedItems = area.items.filter(item => item.id !== id);
    onUpdate({ ...area, items: updatedItems });
  };

  const handleAddCareerEntity = () => {
    if (!entityName.trim()) return;
    const newMetric: MetricGauge = {
      id: `metric-${Date.now()}`,
      label: metricLabel || 'Primary Metric',
      enabled: true,
      type: metricType,
      displayMode: 'counter' as DisplayMode,
      value: 0,
      target: metricTarget || 100,
      unit: metricUnit || (metricType === 'percentage' ? '%' : 'pts'),
      lastUpdated: new Date().toISOString()
    };
    const newEntity: CareerEntity = {
      id: `entity-${Date.now()}`,
      name: entityName,
      type: entityType,
      isPriority: (area.careerEntities?.length || 0) === 0,
      metrics: {
        alignmentScore: 100,
        growthGoals: [newMetric]
      }
    };
    onUpdate({
      ...area,
      careerEntities: [...(area.careerEntities || []), newEntity]
    });
    setEntityName(''); setMetricLabel(''); setMetricTarget(0); setMetricUnit('');
    setShowEntityForm(false);
  };

  const handleUpdateMetricValue = (entityId: string, metricId: string, newValue: number) => {
    const updatedEntities = (area.careerEntities || []).map(entity => {
      if (entity.id !== entityId) return entity;
      const updatedMetrics = entity.metrics.growthGoals.map(m => 
        m.id === metricId ? { ...m, value: newValue, lastUpdated: new Date().toISOString() } : m
      );
      return { ...entity, metrics: { ...entity.metrics, growthGoals: updatedMetrics } };
    });
    onUpdate({ ...area, careerEntities: updatedEntities });
  };

  const handleRemoveEntity = (id: string) => {
    onUpdate({
      ...area,
      careerEntities: (area.careerEntities || []).filter(e => e.id !== id)
    });
  };

  const atlasEmotions = useMemo(() => {
    return Object.entries(EMOTION_DICTIONARY).filter(([name]) => 
      name.toLowerCase().includes(atlasSearch.toLowerCase())
    ).sort(([a], [b]) => a.localeCompare(b));
  }, [atlasSearch]);

  const toggleDailyProtocol = () => {
    setFormItem(prev => ({
      ...prev,
      goalDate: prev.goalDate === 'Daily' ? new Date().toISOString().split('T')[0] : 'Daily'
    }));
  };

  const openForge = (type: CareerEntityType) => {
    setEntityType(type);
    setShowEntityForm(true);
    if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isDaily = formItem.goalDate === 'Daily';
  const isCareer = area.id === CategoryId.CAREER;

  return (
    <div className="space-y-16 pb-32 animate-in fade-in duration-500 max-w-7xl mx-auto px-4">
      {/* HUD Header - Refined to match image */}
      <header className="flex flex-col lg:flex-row items-start justify-between gap-12 pt-8">
        <div className="flex items-center space-x-10">
          <div className="w-24 h-24 sm:w-28 sm:h-28 bg-white dark:bg-stone-dark rounded-[40px] border border-secondary-sage/40 shadow-xl flex items-center justify-center">
            <MinimalIcon icon={area.icon} size={48} color="text-text-sage" />
          </div>
          <div>
            <h2 className="text-5xl md:text-7xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight leading-none">
              {area.title}
            </h2>
            <p className="text-text-sage/30 dark:text-stone-light/20 font-black uppercase tracking-[0.5em] text-xs mt-3">Strategic Blueprinting HUD</p>
          </div>
        </div>

        {/* Calibration Card - Refined to match image */}
        <div className="bg-white dark:bg-stone-dark px-14 py-12 rounded-[56px] border border-secondary-sage/30 shadow-2xl flex flex-col space-y-8 min-w-[420px] relative overflow-hidden group">
           <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>
           <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center space-x-4">
                 <div className="w-2.5 h-2.5 bg-secondary-sage dark:bg-stone-light/40 rounded-full"></div>
                 <label className="text-[12px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.4em]">Subjective Calibration</label>
                 <MinimalIcon icon="info" size={14} color="text-text-sage/20" />
              </div>
              <div className="bg-text-sage dark:bg-stone-light px-5 py-2.5 rounded-2xl shadow-lg">
                 <span className="text-sm font-black text-white dark:text-text-sage font-mono">{area.alignmentScore}%</span>
              </div>
           </div>
           <div className="relative pt-6 px-4 z-10">
              <input 
                 type="range" 
                 min="0" 
                 max="100" 
                 value={area.alignmentScore} 
                 onChange={(e) => onUpdate({ ...area, alignmentScore: parseInt(e.target.value) })} 
                 className="w-full h-2 bg-secondary-sage/20 dark:bg-white/5 rounded-full appearance-none cursor-pointer accent-accent-sage"
              />
           </div>
           <p className="text-[10px] font-black text-text-sage/20 dark:text-stone-light/10 uppercase tracking-[0.6em] text-center pt-4">Trajectory Alignment Protocol</p>
        </div>
      </header>

      {/* CAREER ARCHITECTURE SECTION - Row based assets as per image */}
      {isCareer && (
        <section className="space-y-12 animate-in slide-in-from-top-4 duration-700 pt-8">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-8 px-4">
              <div className="flex items-center space-x-6">
                <h3 className="text-[16px] font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.5em]">Active Professional Assets</h3>
                <MinimalIcon icon="info" size={16} color="text-text-sage/20" />
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => openForge('Business')}
                  className="px-12 py-6 bg-white dark:bg-stone-dark text-text-sage dark:text-stone-light rounded-full text-[11px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl border border-secondary-sage/30"
                >
                  + New Business
                </button>
                <button 
                  onClick={() => openForge('Employment')}
                  className="px-12 py-6 bg-white dark:bg-stone-dark text-text-sage dark:text-stone-light rounded-full text-[11px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl border border-secondary-sage/30"
                >
                  + New Employment
                </button>
              </div>
           </div>

           {/* FORGE FORM */}
           {showEntityForm && (
             <div className="bg-white dark:bg-stone-dark p-12 sm:p-20 rounded-[64px] border border-secondary-sage shadow-[0_48px_96px_rgba(0,0,0,0.1)] space-y-12 animate-in zoom-in-95 duration-500 max-w-5xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-4">
                      <label className="text-[11px] font-black uppercase tracking-widest text-text-sage/30 ml-6">Asset Designation</label>
                      <input 
                        value={entityName} onChange={e => setEntityName(e.target.value)}
                        placeholder="Company Name / Role..." 
                        className="w-full bg-primary-sage dark:bg-black/20 p-8 rounded-[40px] border border-secondary-sage/40 outline-none focus:border-accent-sage font-black text-text-sage dark:text-stone-light shadow-inner" 
                      />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[11px] font-black uppercase tracking-widest text-text-sage/30 ml-6">Classification</label>
                      <div className="flex gap-4 p-2 bg-primary-sage dark:bg-black/20 rounded-[40px] border border-secondary-sage/40 shadow-inner h-full items-center">
                         {['Employment', 'Business'].map(t => (
                           <button key={t} type="button" onClick={() => setEntityType(t as CareerEntityType)} className={`flex-1 py-5 rounded-[32px] text-[11px] font-black uppercase tracking-widest transition-all ${entityType === t ? 'bg-text-sage text-white shadow-lg' : 'text-text-sage/30 hover:text-text-sage'}`}>{t}</button>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="space-y-10 pt-10 border-t border-secondary-sage/10">
                   <p className="text-[11px] font-black uppercase tracking-[0.5em] text-accent-sage text-center">Initial Metric Protocol</p>
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <input value={metricLabel} onChange={e => setMetricLabel(e.target.value)} placeholder="Metric Label..." className="bg-primary-sage dark:bg-black/20 p-6 rounded-[28px] border border-secondary-sage/30 text-xs font-bold outline-none text-text-sage dark:text-stone-light shadow-inner" />
                      <input type="number" value={metricTarget} onChange={e => setMetricTarget(parseFloat(e.target.value) || 0)} placeholder="Target Value..." className="bg-primary-sage dark:bg-black/20 p-6 rounded-[28px] border border-secondary-sage/30 text-xs font-bold outline-none text-text-sage dark:text-stone-light shadow-inner" />
                      <input value={metricUnit} onChange={e => setMetricUnit(e.target.value)} placeholder="Unit ($, %, etc)..." className="bg-primary-sage dark:bg-black/20 p-6 rounded-[28px] border border-secondary-sage/30 text-xs font-bold outline-none text-text-sage dark:text-stone-light shadow-inner" />
                      <select value={metricType} onChange={e => setMetricType(e.target.value as MetricType)} className="bg-primary-sage dark:bg-black/20 p-6 rounded-[28px] border border-secondary-sage/30 text-xs font-black uppercase tracking-widest outline-none text-text-sage dark:text-stone-light shadow-inner">
                         <option value="fixed">Fixed Target</option>
                         <option value="percentage">Growth %</option>
                      </select>
                   </div>
                </div>

                <div className="flex gap-6">
                   <button type="button" onClick={() => setShowEntityForm(false)} className="flex-1 py-8 text-[11px] font-black uppercase tracking-widest text-text-sage/30">Cancel Protocol</button>
                   <button type="button" onClick={handleAddCareerEntity} className="flex-[2] py-8 bg-text-sage text-white rounded-[40px] text-xs font-black uppercase tracking-[0.5em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">Establish Asset Architecture</button>
                </div>
             </div>
           )}

           {/* ASSET CARDS - List View */}
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {(area.careerEntities || []).map(entity => {
                const isViewingMetrics = viewingMetricsId === entity.id;
                return (
                  <div key={entity.id} className="bg-white dark:bg-stone-dark p-8 rounded-[64px] border border-secondary-sage/30 shadow-[0_24px_64px_rgba(0,0,0,0.06)] flex flex-col transition-all group overflow-hidden">
                     <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center space-x-10">
                          <div className="w-24 h-24 bg-primary-sage dark:bg-white/5 rounded-[40px] flex items-center justify-center shadow-inner">
                            <MinimalIcon icon="suit" size={40} color="text-text-sage/30" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase leading-none">{entity.name}</h4>
                            <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/20">{entity.type} Entity</span>
                          </div>
                        </div>
                        
                        <div className="flex gap-3">
                           <button className="w-14 h-14 bg-white dark:bg-stone-dark rounded-2xl shadow-xl flex items-center justify-center border border-secondary-sage/10 text-text-sage/20 hover:text-accent-sage hover:border-accent-sage/30 transition-all"><MinimalIcon icon="edit" size={20} /></button>
                           <button onClick={() => setViewingMetricsId(isViewingMetrics ? null : entity.id)} className={`w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center border border-secondary-sage/10 transition-all ${isViewingMetrics ? 'bg-text-sage text-white' : 'bg-white dark:bg-stone-dark text-text-sage/20 hover:text-accent-sage'}`}><MinimalIcon icon="dashboard" size={20} color="inherit" /></button>
                           <button onClick={() => handleRemoveEntity(entity.id)} className="w-14 h-14 bg-white dark:bg-stone-dark rounded-2xl shadow-xl flex items-center justify-center border border-secondary-sage/10 text-text-sage/20 hover:text-rose-500 hover:border-rose-200 transition-all"><MinimalIcon icon="trash" size={20} /></button>
                        </div>
                     </div>

                     {isViewingMetrics && (
                       <div className="mt-10 p-10 bg-primary-sage/40 dark:bg-black/20 rounded-[48px] border border-secondary-sage/20 space-y-10 animate-in slide-in-from-top-4 duration-500">
                          {entity.metrics.growthGoals.map(m => (
                            <div key={m.id} className="space-y-6">
                               <div className="flex justify-between items-end">
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-black uppercase tracking-widest text-text-sage/40">{m.label}</p>
                                    <p className="text-[9px] font-black text-accent-sage uppercase">{m.type === 'percentage' ? 'Growth Trajectory' : 'Fixed Protocol'}</p>
                                  </div>
                                  <div className="text-[9px] font-bold text-text-sage/20 uppercase tracking-widest">
                                     Sync: {new Date(m.lastUpdated).toLocaleDateString()}
                                  </div>
                               </div>
                               
                               <div className="flex items-center gap-6">
                                  <div className="flex items-end gap-3 text-text-sage dark:text-stone-light">
                                     <span className="text-4xl font-black">{m.value}</span>
                                     <span className="text-[12px] font-black opacity-30 mb-2">/ {m.target} {m.unit}</span>
                                  </div>
                                  <div className="flex-1 flex items-center gap-4">
                                     <input 
                                        type="number" 
                                        value={m.value} 
                                        onChange={(e) => handleUpdateMetricValue(entity.id, m.id, parseFloat(e.target.value) || 0)}
                                        className="w-28 bg-white dark:bg-stone-dark border-2 border-secondary-sage/20 rounded-2xl px-6 py-3 text-sm font-black outline-none focus:border-accent-sage transition-all text-text-sage dark:text-stone-light shadow-sm"
                                     />
                                     <div className="flex-1 h-3 bg-secondary-sage/20 rounded-full overflow-hidden shadow-inner">
                                        <div className="h-full bg-accent-sage transition-all duration-1000" style={{ width: `${Math.min((m.value/(m.target||1))*100, 100)}%` }} />
                                     </div>
                                  </div>
                               </div>
                            </div>
                          ))}
                       </div>
                     )}
                  </div>
                );
              })}
           </div>
        </section>
      )}

      {/* BLUEPRINT FORM */}
      <section ref={formRef} className="space-y-16 pt-24 border-t-2 border-secondary-sage/10 relative">
        <div className="flex flex-col items-center justify-center space-y-6">
           <p className="text-[12px] font-black text-text-sage/30 uppercase tracking-[0.6em]">Future Self Horizon</p>
           <div className="flex items-center bg-white dark:bg-stone-dark border border-secondary-sage/40 rounded-full p-2.5 shadow-2xl gap-2">
              {(['proximity', 'emerging', 'ultimate'] as TimeHorizon[]).map((horizon) => (
                <button
                  key={horizon}
                  type="button"
                  onClick={() => setFormItem(prev => ({ ...prev, targetHorizon: horizon }))}
                  className={`px-12 py-4 rounded-full transition-all duration-500 ${formItem.targetHorizon === horizon ? 'bg-text-sage dark:bg-stone-light text-white dark:text-text-sage shadow-lg font-black' : 'text-text-sage/30 hover:text-text-sage'}`}
                >
                  <span className="text-[11px] uppercase tracking-[0.3em] font-black">{horizon}</span>
                </button>
              ))}
           </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 px-2 border-b border-secondary-sage/10 pb-12">
           <div className="flex items-center space-x-8">
              <div className="w-24 h-[1.5px] bg-secondary-sage/30"></div>
              <h3 className="text-[20px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.6em]">New Manifestation</h3>
           </div>
           <div className="flex items-center gap-8">
              <label className="flex items-center gap-4 cursor-pointer group">
                 <input type="checkbox" checked={formItem.isHighImpact} onChange={e => setFormItem({...formItem, isHighImpact: e.target.checked})} className="hidden" />
                 <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${formItem.isHighImpact ? 'bg-accent-coral border-accent-coral text-white shadow-lg' : 'border-secondary-sage/30'}`}>
                    <MinimalIcon icon="bolt" size={20} color="inherit" />
                 </div>
                 <span className="text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40 group-hover:text-text-sage">High Impact</span>
              </label>
              <button 
                type="button"
                onClick={toggleDailyProtocol}
                className={`px-10 py-4 rounded-full border-2 transition-all duration-300 ${
                  isDaily 
                    ? 'bg-text-sage text-white border-text-sage dark:bg-stone-light dark:text-text-sage shadow-lg' 
                    : 'bg-primary-sage/60 dark:bg-white/5 border-secondary-sage/40 text-text-sage/40 hover:border-text-sage/40'
                }`}
              >
                 <span className="text-[11px] font-black uppercase tracking-widest">{isDaily ? 'DAILY ACTIVE' : 'MARK DAILY'}</span>
              </button>
           </div>
        </div>

        {/* Vision & Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
          <div className="space-y-6">
            <div className="flex items-center space-x-6 ml-10 opacity-30">
              <MinimalIcon icon="spiritual" size={24} />
              <h4 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.5em]">The Vision</h4>
            </div>
            <textarea
              name="result" value={formItem.result} onChange={handleInputChange}
              className="w-full h-56 p-12 rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="I intend to..."
            />
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-6 ml-10 opacity-30">
              <MinimalIcon icon="bolt" size={24} />
              <h4 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.5em]">Action Protocol</h4>
            </div>
            <textarea
              name="action" value={formItem.action} onChange={handleInputChange}
              className="w-full h-56 p-12 rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="The daily protocol is..."
            />
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-6 ml-10 opacity-30">
              <MinimalIcon icon="thought" size={24} />
              <h4 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.5em]">Mindset Alignment</h4>
            </div>
            <textarea
              name="thought" value={formItem.thought} onChange={handleInputChange}
              className="w-full h-56 p-12 rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="I have..."
            />
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 ml-10 mr-14">
              <div className="flex items-center space-x-6 opacity-30">
                <MinimalIcon icon="feeling" size={24} />
                <h4 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.5em]">Target Emotion</h4>
              </div>
              <button type="button" onClick={() => setShowAtlas(true)} className="flex items-center gap-4 px-6 py-2 bg-primary-sage/60 dark:bg-white/5 border border-accent-gold/20 rounded-full text-[10px] font-black uppercase tracking-[0.3em] text-accent-gold hover:bg-accent-gold/10 transition-all shadow-sm">
                <MinimalIcon icon="star" size={14} color="inherit" />
                <span>Open Atlas</span>
              </button>
            </div>
            <textarea
              name="feeling" value={formItem.feeling} onChange={handleInputChange}
              className="w-full h-56 p-12 rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="Grateful, Abundant..."
            />
          </div>
        </div>

        {/* AFFIRMATION PROTOCOLS */}
        <section className="space-y-12 bg-[#FDFBF7] dark:bg-black/20 p-16 sm:p-24 rounded-[80px] border border-accent-gold/20 shadow-inner">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-10 mb-6">
              <div className="flex items-center space-x-8">
                 <div className="p-6 bg-accent-gold/10 rounded-[32px] shadow-xl border border-accent-gold/10">
                    <MinimalIcon icon="star" size={32} color="text-accent-gold" />
                 </div>
                 <div>
                   <h4 className="text-lg font-header font-black uppercase tracking-[0.4em] text-text-sage dark:text-stone-light">Affirmation Protocols</h4>
                   <p className="text-[11px] font-black text-accent-gold/50 uppercase tracking-[0.6em] mt-2">Linguistic Identity Synchronization</p>
                 </div>
              </div>
              <button 
                type="button" 
                onClick={handleAiAffirmations} 
                disabled={isGeneratingAffirmations || !formItem.result.trim()}
                className="group flex items-center gap-6 px-16 py-7 bg-white dark:bg-stone-dark text-accent-gold border-2 border-accent-gold/40 rounded-full text-[12px] font-black uppercase tracking-[0.4em] shadow-2xl hover:bg-accent-gold hover:text-white transition-all disabled:opacity-50"
              >
                <MinimalIcon icon="star" size={20} color="inherit" className="group-hover:rotate-12 transition-transform" />
                <span>Forge AI Affirmations</span>
              </button>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-4">
                  <textarea 
                    value={formItem.affirmations?.[i] || ''} 
                    onChange={e => handleAffirmationChange(i, e.target.value)}
                    placeholder={`Anchor ${i + 1}...`}
                    className="w-full h-40 p-10 rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/10 text-[14px] font-medium leading-relaxed italic outline-none focus:border-accent-gold/30 shadow-lg resize-none text-text-sage dark:text-stone-light"
                  />
                </div>
              ))}
           </div>
        </section>

        {/* Date and Milestones */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
           <div className="space-y-10">
              <div className="flex items-center space-x-6 ml-10 opacity-30">
                <MinimalIcon icon="calendar" size={24} />
                <h4 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.5em]">Overall Target Date</h4>
              </div>
              <div className="bg-white dark:bg-stone-dark p-16 rounded-[72px] border border-secondary-sage/10 shadow-2xl flex items-center justify-center relative">
                 <input 
                   type="date" name="goalDate" value={isDaily ? '' : formItem.goalDate} onChange={handleInputChange}
                   disabled={isDaily}
                   className={`bg-primary-sage/40 dark:bg-black/20 px-12 py-8 rounded-full text-xl font-black tracking-widest outline-none border border-secondary-sage/10 text-center transition-all text-text-sage dark:text-stone-light ${isDaily ? 'opacity-20' : 'opacity-100'}`}
                 />
                 {isDaily && (
                   <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                     <span className="text-xl font-black tracking-[0.5em] text-accent-sage/30 uppercase">Daily Protocol</span>
                   </div>
                 )}
              </div>
           </div>

           <div className="space-y-10">
              <div className="flex items-center space-x-6 ml-10 opacity-30">
                <MinimalIcon icon="career" size={24} />
                <h4 className="text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.5em]">Milestone Architecture</h4>
              </div>
              <div className="bg-white dark:bg-stone-dark p-16 rounded-[72px] border border-secondary-sage/10 shadow-2xl space-y-8">
                 <input 
                    value={milestoneLabel}
                    onChange={e => setMilestoneLabel(e.target.value)}
                    placeholder="Draft Milestone Label..." 
                    className="w-full bg-primary-sage/40 dark:bg-black/20 px-10 py-6 rounded-[32px] text-sm font-black outline-none border border-secondary-sage/10 text-text-sage dark:text-stone-light shadow-inner" 
                 />
                 <input 
                    type="date" value={milestoneDate} onChange={e => setMilestoneDate(e.target.value)}
                    className="w-full bg-primary-sage/40 dark:bg-black/20 px-10 py-6 rounded-[32px] text-sm font-black outline-none border border-secondary-sage/10 text-text-sage dark:text-stone-light shadow-inner" 
                 />
                 <button 
                   type="button"
                   onClick={handleAddMilestone}
                   className="w-full py-8 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[40px] text-[12px] font-black uppercase tracking-[0.5em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
                 >
                   Anchor Milestone
                 </button>
              </div>
           </div>
        </div>
        
        <div className="pt-24 flex justify-center pb-20">
           <button 
            type="button" onClick={() => handleAddItem()} 
            className="w-full max-w-3xl py-12 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[56px] text-[18px] font-black uppercase tracking-[0.7em] shadow-[0_48px_96px_rgba(0,0,0,0.2)] hover:scale-105 active:scale-95 transition-all"
           >
             {editingId ? 'Update Master Blueprint' : 'Anchor Intention'}
           </button>
        </div>
      </section>

      {/* Manifestation Ledger Section */}
      <section className="space-y-16 pt-32 border-t-2 border-secondary-sage/10 relative">
        <div className="px-4 flex items-center space-x-10">
          <div className="w-24 h-[1.5px] bg-secondary-sage/40"></div>
          <h3 className="text-xl font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.8em]">Manifestation Ledger</h3>
        </div>
        
        {area.items.length === 0 ? (
          <div className="py-40 text-center bg-white dark:bg-stone-dark/30 rounded-[80px] border-4 border-dashed border-secondary-sage/40 px-10">
            <p className="text-2xl font-black text-text-sage/10 uppercase tracking-[0.8em]">Architecture Ledger Clear.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {area.items.map((item) => {
              const statusConfig = getStatusConfig(item.status);
              return (
                <div key={item.id} className="bg-white dark:bg-stone-dark p-14 sm:p-20 rounded-[80px] border border-secondary-sage/20 shadow-sm transition-all hover:shadow-[0_48px_96px_rgba(0,0,0,0.08)] group relative overflow-hidden">
                  <div className={`absolute top-0 left-0 bottom-0 w-4 ${statusConfig.color}`}></div>
                  
                  <div className="flex flex-col lg:flex-row items-start gap-20">
                    <div className="flex-1 space-y-12 pl-10">
                       <div className="space-y-8">
                          <div className="flex items-center gap-6">
                             <div className="bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/30 rounded-full px-8 py-3">
                                <span className="text-[11px] font-black uppercase tracking-[0.5em] text-text-sage/30">{item.targetHorizon || 'Proximity'} Horizon</span>
                             </div>
                             {item.isHighImpact && <span className="text-accent-coral text-2xl animate-pulse">★</span>}
                             <div className="ml-auto flex items-center gap-3">
                                <span className="text-[10px] font-black text-text-sage/20 uppercase tracking-widest">{item.goalDate === 'Daily' ? 'RECURRING' : 'TARGETED'}</span>
                             </div>
                          </div>
                          <h4 className="text-4xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase leading-tight tracking-tight">{item.result}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-6">
                             <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-text-sage/30">Protocol</p>
                                <p className="text-lg font-medium opacity-70 italic text-text-sage dark:text-stone-light">"{item.action}"</p>
                             </div>
                             <div className="space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-text-sage/30">Resonance</p>
                                <p className="text-lg font-medium opacity-70 italic text-text-sage dark:text-stone-light">"{item.feeling}"</p>
                             </div>
                          </div>
                       </div>
                       
                       {item.affirmations && item.affirmations.some(a => a.trim()) && (
                         <div className="pt-10 border-t border-secondary-sage/10 space-y-6">
                            <p className="text-[9px] font-black uppercase tracking-[0.6em] text-accent-gold/60">Active Identity Synchronizations</p>
                            <div className="flex flex-col gap-4">
                               {item.affirmations.filter(a => a.trim()).map((a, i) => (
                                 <p key={i} className="text-[15px] font-medium italic text-text-sage/60 dark:text-stone-light/50 border-l-3 border-accent-gold/10 pl-8 py-1.5">"{a}"</p>
                               ))}
                            </div>
                         </div>
                       )}

                       {item.milestones && item.milestones.length > 0 && (
                          <div className="pt-10 space-y-6">
                             <p className="text-[9px] font-black uppercase tracking-[0.6em] text-text-sage/30">Milestones Architecture</p>
                             <div className="flex flex-wrap gap-6">
                                {item.milestones.map(m => (
                                   <div key={m.id} className="bg-primary-sage/40 dark:bg-white/5 border border-secondary-sage/20 rounded-3xl px-8 py-4 flex items-center gap-5">
                                      <div className={`w-3 h-3 rounded-full ${getStatusConfig(m.status).color}`}></div>
                                      <span className="text-[13px] font-black text-text-sage/60 dark:text-stone-light">{m.label}</span>
                                      <span className="text-[10px] font-black opacity-20 dark:text-stone-light/20">{new Date(m.targetDate).toLocaleDateString()}</span>
                                   </div>
                                ))}
                             </div>
                          </div>
                       )}
                    </div>

                    <div className="flex flex-row lg:flex-col gap-6 shrink-0 pr-6">
                       <button onClick={() => handleEditItem(item)} className="p-8 bg-primary-sage/60 dark:bg-white/5 rounded-[32px] text-text-sage/30 hover:text-accent-sage transition-all hover:scale-110 active:scale-95 shadow-lg">
                         <MinimalIcon icon="edit" size={28} />
                       </button>
                       <button onClick={() => handleDeleteItem(item.id)} className="p-8 bg-primary-sage/60 dark:bg-white/5 rounded-[32px] text-text-sage/30 hover:text-accent-coral transition-all hover:scale-110 active:scale-95 shadow-lg">
                         <MinimalIcon icon="trash" size={28} />
                       </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Horizon Label Footer */}
      <div className="flex justify-end px-10 pt-20">
         <div className="bg-white/50 dark:bg-stone-dark/50 backdrop-blur-md px-10 py-5 rounded-full border border-secondary-sage/20 flex items-center gap-10 shadow-xl">
            <div className="flex items-center gap-3">
               <p className="text-[10px] font-black text-text-sage/30 uppercase tracking-[0.4em]">Future Self Horizon</p>
               <MinimalIcon icon="info" size={12} color="text-text-sage/20" />
            </div>
            <div className="flex gap-4">
               {['PROXIMITY', 'EMERGING', 'ULTIMATE'].map(h => (
                 <button key={h} className={`px-6 py-2 rounded-full text-[9px] font-black tracking-widest transition-all ${h.toLowerCase() === formItem.targetHorizon ? 'bg-accent-sage text-white shadow-md' : 'text-text-sage/20 hover:text-text-sage'}`}>{h}</button>
               ))}
            </div>
         </div>
      </div>

      {/* Atlas Modal */}
      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
           <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-sage/10 h-[85vh] flex flex-col animate-in zoom-in-95">
              <header className="p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em] text-text-sage dark:text-stone-light">Emotional Atlas</h3>
                <input type="text" placeholder="SEARCH..." value={atlasSearch} onChange={(e) => setAtlasSearch(e.target.value)} className="bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-6 py-2 text-[10px] outline-none text-text-sage dark:text-stone-light" />
                <button onClick={() => setShowAtlas(false)} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={20} /></button>
              </header>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar grid grid-cols-2 md:grid-cols-4 gap-3">
                {atlasEmotions.map(([name, definition]) => (
                  <button key={name} title={definition} onClick={() => {
                    const current = formItem.feeling;
                    const next = current ? `${current}, ${name}` : name;
                    setFormItem(prev => ({ ...prev, feeling: next }));
                    setShowAtlas(false);
                  }} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage text-left text-[10px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{name}</button>
                ))}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default IntentionForm;
