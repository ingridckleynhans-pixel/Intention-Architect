
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { IntentionArea, IntentionItem, CategoryId, Milestone, MilestoneStatus, ItemStatus, TimeHorizon, CareerEntity, CareerEntityType, CareerEntityStatus, MetricGauge, MetricType, DisplayMode } from '../types';
import { EMOTION_DICTIONARY } from '../constants';
import { generateAffirmationsForItem } from '../services/geminiService';
import { AI_ENABLED } from '../services/aiClient';
import MinimalIcon from './MinimalIcon';
import InfoTooltip from './InfoTooltip';
import { useAppStore } from '../store';

interface IntentionFormProps {
  areaId: string;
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

const IntentionForm: React.FC<IntentionFormProps> = ({ areaId }) => {
  const store = useAppStore();
  const area = store.areas[areaId];
  const onUpdate = store.updateArea;
  const userId = store.user?.id || '';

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

  const [entityStatus, setEntityStatus] = useState<CareerEntityStatus>('Active');
  const [isPrimaryStream, setIsPrimaryStream] = useState(false);
  const [showMore, setShowMore] = useState(false);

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
    isHighImpact: false,
    linkedEntityId: '',
    revenueTarget: 0,
    goalId: ''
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
    setShowMore(!!(item.affirmations?.some(a => a.trim()) || item.milestones?.length));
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
      status: entityStatus,
      isPrimaryStream: isPrimaryStream,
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
  };

  const isDaily = formItem.goalDate === 'Daily';
  const areaGoals = store.goals.filter(g => g.areaId === area.id && (g.status === 'active' || g.id === formItem.goalId));
  const goalTitle = (id?: string) => store.goals.find(g => g.id === id)?.title;

  // Simple, offline affirmation starters built from what was typed.
  const fillStarterAffirmations = () => {
    const clean = (t: string) => t.trim().replace(/^i (intend to|will|want to)\s+/i, '').replace(/[.!]+$/, '');
    const r = clean(formItem.result), a = clean(formItem.action), f = formItem.feeling.trim().replace(/[.!]+$/, '').toLowerCase();
    const starters = [
      r && (/^i\s/i.test(r) ? `I${r.slice(1)}.` : `I am becoming someone who ${r.charAt(0).toLowerCase() + r.slice(1)}.`),
      a && `Every day I show up: ${a.charAt(0).toLowerCase() + a.slice(1)}.`,
      f ? `I allow myself to feel ${f}.` : 'I am worthy of what I am building.',
    ];
    setFormItem(prev => ({ ...prev, affirmations: [0, 1, 2].map(i => (prev.affirmations?.[i]?.trim() ? prev.affirmations[i] : starters[i] || '')) }));
  };
  const isCareer = area.id === CategoryId.CAREER;

  return (
    <div className="space-y-12 sm:space-y-16 pb-24 animate-in fade-in duration-500 max-w-7xl mx-auto">
      {/* HUD Header - Responsive */}
      <header className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-10 sm:gap-12">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-10">
          <div className="w-20 h-20 sm:w-28 sm:h-28 bg-white dark:bg-stone-dark rounded-[32px] sm:rounded-[40px] border border-secondary-sage/40 shadow-xl flex items-center justify-center shrink-0">
            <MinimalIcon icon={area.icon} size={36} className="sm:scale-125" color="text-text-sage" />
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-4xl sm:text-5xl lg:text-7xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tight leading-none">
              {area.title}
            </h2>
            <p className="text-text-sage/30 dark:text-stone-light/20 font-black uppercase tracking-[0.4em] sm:tracking-[0.5em] text-[10px] sm:text-xs mt-3">Your intentions for this area</p>
          </div>
        </div>

        {/* Calibration Card - Responsive */}
        <div className="bg-white dark:bg-stone-dark px-6 py-10 sm:px-14 sm:py-12 rounded-[40px] sm:rounded-[56px] border border-secondary-sage/30 shadow-2xl flex flex-col space-y-6 sm:space-y-8 w-full sm:max-w-[440px] relative overflow-hidden group">
          <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>
          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-secondary-sage dark:bg-stone-light/40 rounded-full"></div>
              <label className="text-[10px] sm:text-[12px] font-black text-text-sage/40 dark:text-stone-light/40 uppercase tracking-[0.3em] sm:tracking-[0.4em]">How aligned I feel right now</label>
              <InfoTooltip content="Rate your current alignment with this dimension's vision. Frequent calibration helps detect system drift before it affects momentum." />
            </div>
            <div className="bg-text-sage dark:bg-stone-light px-4 py-2 rounded-2xl shadow-lg">
              <span className="text-xs sm:text-sm font-black text-white dark:text-text-sage font-mono">{area.alignmentScore}%</span>
            </div>
          </div>
          <div className="relative pt-6 sm:pt-8 px-2 sm:px-4 z-10 group/slider">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 opacity-0 group-hover/slider:opacity-100 transition-opacity bg-text-sage text-white text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest whitespace-nowrap z-20 pointer-events-none mb-2">Drag to Calibrate Trajectory</div>
            <input
              type="range"
              min="0"
              max="100"
              value={area.alignmentScore}
              onChange={(e) => onUpdate({ ...area, alignmentScore: parseInt(e.target.value) })}
              className="w-full h-3 bg-secondary-sage/30 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-accent-sage border border-secondary-sage/20"
              style={{
                background: `linear-gradient(to right, var(--accent-sage) 0%, var(--accent-sage) ${area.alignmentScore}%, transparent ${area.alignmentScore}%, transparent 100%)`
              }}
            />
            <div className="flex justify-between mt-3 px-1">
               {[0, 25, 50, 75, 100].map(val => (
                 <div key={val} className="flex flex-col items-center">
                    <div className="w-[1px] h-1.5 bg-secondary-sage/40 mb-1"></div>
                    <span className="text-[7px] font-bold text-text-sage/20 uppercase tracking-tighter">{val}%</span>
                 </div>
               ))}
            </div>
          </div>
          <p className="text-[9px] font-black text-text-sage/20 dark:text-stone-light/10 uppercase tracking-[0.5em] text-center pt-4 sm:pt-6">Trajectory Alignment Protocol</p>
        </div>
      </header>

      {/* CAREER ARCHITECTURE SECTION - Row based assets */}
      {isCareer && (
        <section className="space-y-10 animate-in slide-in-from-top-4 duration-700">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 px-2">
            <div className="flex items-center space-x-4">
              <h3 className="text-[14px] sm:text-[16px] font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.4em]">Active Professional Assets</h3>
              <MinimalIcon icon="info" size={14} color="text-text-sage/20" />
            </div>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 w-full md:w-auto">
              <button
                onClick={() => openForge('Business')}
                className="flex-1 sm:flex-none px-6 py-4 sm:px-10 sm:py-5 bg-white dark:bg-stone-dark text-text-sage dark:text-stone-light rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl border border-secondary-sage/30"
              >
                + Business
              </button>
              <button
                onClick={() => openForge('Employment')}
                className="flex-1 sm:flex-none px-6 py-4 sm:px-10 sm:py-5 bg-white dark:bg-stone-dark text-text-sage dark:text-stone-light rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl border border-secondary-sage/30"
              >
                + Employment
              </button>
              <button
                onClick={() => openForge('Project')}
                className="flex-1 sm:flex-none px-6 py-4 sm:px-10 sm:py-5 bg-white dark:bg-stone-dark text-text-sage dark:text-stone-light rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl border border-secondary-sage/30"
              >
                + Project
              </button>
            </div>
          </div>

          {showEntityForm && (
            <div className="bg-white dark:bg-stone-dark p-8 sm:p-16 rounded-[48px] sm:rounded-[64px] border border-secondary-sage shadow-2xl space-y-10 animate-in zoom-in-95 duration-500 max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-sage/30 ml-4">Asset Designation</label>
                  <input
                    value={entityName} onChange={e => setEntityName(e.target.value)}
                    placeholder="Company Name / Role..."
                    className="w-full bg-primary-sage dark:bg-black/20 p-6 rounded-[32px] border border-secondary-sage/40 outline-none focus:border-accent-sage font-black text-text-sage dark:text-stone-light shadow-inner"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-sage/30 ml-4">Classification</label>
                  <div className="flex gap-3 p-1.5 bg-primary-sage dark:bg-black/20 rounded-[32px] border border-secondary-sage/40 shadow-inner h-full items-center">
                    {['Employment', 'Business', 'Project'].map(t => (
                      <button key={t} type="button" onClick={() => setEntityType(t as CareerEntityType)} className={`flex-1 py-4 rounded-[28px] text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${entityType === t ? 'bg-text-sage text-white shadow-lg' : 'text-text-sage/30 hover:text-text-sage'}`}>{t}</button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-sage/30 ml-4">Operational Status</label>
                  <div className="flex gap-3 p-1.5 bg-primary-sage dark:bg-black/20 rounded-[32px] border border-secondary-sage/40 shadow-inner h-full items-center">
                    {['Active', 'Building', 'Planned'].map(s => (
                      <button key={s} type="button" onClick={() => setEntityStatus(s as CareerEntityStatus)} className={`flex-1 py-4 rounded-[28px] text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${entityStatus === s ? 'bg-accent-sage text-white shadow-lg' : 'text-text-sage/30 hover:text-text-sage'}`}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4 flex flex-col justify-center">
                  <label className="flex items-center gap-4 cursor-pointer group ml-4">
                    <input type="checkbox" checked={isPrimaryStream} onChange={e => setIsPrimaryStream(e.target.checked)} className="hidden" />
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${isPrimaryStream ? 'bg-accent-gold border-accent-gold text-white shadow-lg' : 'border-secondary-sage/30'}`}>
                      {isPrimaryStream && <MinimalIcon icon="check" size={12} color="inherit" />}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/30 group-hover:text-text-sage">Primary Income Stream</span>
                  </label>
                </div>
              </div>

              <div className="space-y-8 pt-8 border-t border-secondary-sage/10">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-accent-sage text-center">Initial Metric Protocol</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  <input value={metricLabel} onChange={e => setMetricLabel(e.target.value)} placeholder="Metric Label..." className="bg-primary-sage dark:bg-black/20 p-5 rounded-[24px] border border-secondary-sage/30 text-[10px] font-bold outline-none text-text-sage dark:text-stone-light" />
                  <input type="number" value={metricTarget} onChange={e => setMetricTarget(parseFloat(e.target.value) || 0)} placeholder="Target Value..." className="bg-primary-sage dark:bg-black/20 p-5 rounded-[24px] border border-secondary-sage/30 text-[10px] font-bold outline-none text-text-sage dark:text-stone-light" />
                  <input value={metricUnit} onChange={e => setMetricUnit(e.target.value)} placeholder="Unit ($, %, etc)..." className="bg-primary-sage dark:bg-black/20 p-5 rounded-[24px] border border-secondary-sage/30 text-[10px] font-bold outline-none text-text-sage dark:text-stone-light" />
                  <select value={metricType} onChange={e => setMetricType(e.target.value as MetricType)} className="bg-primary-sage dark:bg-black/20 p-5 rounded-[24px] border border-secondary-sage/30 text-[10px] font-black uppercase tracking-widest outline-none text-text-sage dark:text-stone-light">
                    <option value="fixed">Fixed Target</option>
                    <option value="percentage">Growth %</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pt-4">
                <button type="button" onClick={() => setShowEntityForm(false)} className="py-6 text-[10px] font-black uppercase tracking-widest text-text-sage/30">Cancel Protocol</button>
                <button type="button" onClick={handleAddCareerEntity} className="flex-1 py-7 bg-text-sage text-white rounded-[32px] text-[10px] font-black uppercase tracking-[0.4em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">Establish Asset Architecture</button>
              </div>
            </div>
          )}

          {/* ASSET CARDS - List View */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 px-2">
            {(area.careerEntities || []).map(entity => {
              const isViewingMetrics = viewingMetricsId === entity.id;
              return (
                <div key={entity.id} className="bg-white dark:bg-stone-dark p-6 sm:p-8 rounded-[48px] sm:rounded-[64px] border border-secondary-sage/30 shadow-xl flex flex-col transition-all group overflow-hidden">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative z-10">
                    <div className="flex items-center space-x-6 sm:space-x-10">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-primary-sage dark:bg-white/5 rounded-[32px] sm:rounded-[40px] flex items-center justify-center shrink-0 shadow-inner">
                        <MinimalIcon icon="suit" size={32} className="sm:scale-125" color="text-text-sage/30" />
                      </div>
                      <div className="space-y-1 text-center sm:text-left">
                        <h4 className="text-xl sm:text-2xl font-header font-black text-text-sage dark:text-stone-light uppercase leading-none">{entity.name}</h4>
                        <span className="text-[9px] font-black uppercase tracking-widest text-text-sage/20">{entity.type} Entity</span>
                      </div>
                    </div>

                    <div className="flex gap-2 sm:gap-3">
                      <button className="w-12 h-12 sm:w-14 sm:h-14 bg-white dark:bg-stone-dark rounded-2xl shadow-lg flex items-center justify-center border border-secondary-sage/10 text-text-sage/20 hover:text-accent-sage transition-all"><MinimalIcon icon="edit" size={18} /></button>
                      <button onClick={() => setViewingMetricsId(isViewingMetrics ? null : entity.id)} className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-lg flex items-center justify-center border border-secondary-sage/10 transition-all ${isViewingMetrics ? 'bg-text-sage text-white' : 'bg-white dark:bg-stone-dark text-text-sage/20 hover:text-accent-sage'}`}><MinimalIcon icon="dashboard" size={18} color="inherit" /></button>
                      <button onClick={() => handleRemoveEntity(entity.id)} className="w-12 h-12 sm:w-14 sm:h-14 bg-white dark:bg-stone-dark rounded-2xl shadow-lg flex items-center justify-center border border-secondary-sage/10 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="trash" size={18} /></button>
                    </div>
                  </div>

                  {isViewingMetrics && (
                    <div className="mt-8 p-6 sm:p-10 bg-primary-sage/40 dark:bg-black/20 rounded-[32px] sm:rounded-[48px] border border-secondary-sage/20 space-y-8 animate-in slide-in-from-top-4 duration-500">
                      {entity.metrics.growthGoals.map(m => (
                        <div key={m.id} className="space-y-5">
                          <div className="flex justify-between items-end">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black uppercase tracking-widest text-text-sage/40">{m.label}</p>
                              <p className="text-[8px] font-black text-accent-sage uppercase">{m.type === 'percentage' ? 'Growth Trajectory' : 'Fixed Protocol'}</p>
                            </div>
                            <div className="text-[8px] font-bold text-text-sage/20 uppercase tracking-widest">
                              Sync: {new Date(m.lastUpdated).toLocaleDateString()}
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                            <div className="flex items-end gap-2 text-text-sage dark:text-stone-light shrink-0">
                              <span className="text-3xl sm:text-4xl font-black">{m.value}</span>
                              <span className="text-[10px] sm:text-[12px] font-black opacity-30 mb-2">/ {m.target} {m.unit}</span>
                            </div>
                            <div className="flex-1 flex items-center gap-4 w-full">
                              <input
                                type="number"
                                value={m.value}
                                onChange={(e) => handleUpdateMetricValue(entity.id, m.id, parseFloat(e.target.value) || 0)}
                                className="w-20 sm:w-28 bg-white dark:bg-stone-dark border border-secondary-sage/20 rounded-2xl px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-sm font-black outline-none focus:border-accent-sage transition-all text-text-sage dark:text-stone-light shadow-sm"
                              />
                              <div className="flex-1 h-2 sm:h-3 bg-secondary-sage/20 rounded-full overflow-hidden shadow-inner">
                                <div className="h-full bg-accent-sage transition-all duration-1000" style={{ width: `${Math.min((m.value / (m.target || 1)) * 100, 100)}%` }} />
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
      <section ref={formRef} className="space-y-12 sm:space-y-16 pt-16 sm:pt-24 border-t-2 border-secondary-sage/10">
        <div className="flex flex-col items-center justify-center space-y-6">
            <div className="flex items-center gap-4">
              <p className="text-[10px] sm:text-[12px] font-black text-text-sage/30 uppercase tracking-[0.4em] sm:tracking-[0.6em]">Future Self Horizon</p>
              <InfoTooltip content="Temporal distance of this intention. Proximity = 0-2y. Emerging = 2-5y. Ultimate = 5y+ permanent identity shift." />
            </div>
            <div className="flex items-center bg-white dark:bg-stone-dark border border-secondary-sage/40 rounded-full p-1.5 sm:p-2.5 shadow-2xl gap-1 sm:gap-2">
            {(['proximity', 'emerging', 'ultimate'] as TimeHorizon[]).map((horizon) => (
              <button
                key={horizon}
                type="button"
                onClick={() => setFormItem(prev => ({ ...prev, targetHorizon: horizon }))}
                className={`px-6 py-3 sm:px-12 sm:py-4 rounded-full transition-all duration-500 ${formItem.targetHorizon === horizon ? 'bg-text-sage dark:bg-stone-light text-white dark:text-text-sage shadow-lg font-black' : 'text-text-sage/30 hover:text-text-sage'}`}
              >
                <span className="text-[9px] sm:text-[11px] uppercase tracking-widest font-black">{horizon}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 px-2 border-b border-secondary-sage/10 pb-10">
          <div className="flex items-center space-x-6 sm:space-x-8">
            <div className="w-16 sm:w-24 h-[1.5px] bg-secondary-sage/30"></div>
            <h3 className="text-[16px] sm:text-[20px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.6em]">New intention</h3>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8">
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-3 sm:gap-4 cursor-pointer group">
                <input type="checkbox" checked={formItem.isHighImpact} onChange={e => setFormItem({ ...formItem, isHighImpact: e.target.checked })} className="hidden" />
                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center transition-all ${formItem.isHighImpact ? 'bg-accent-coral border-accent-coral text-white shadow-lg' : 'border-secondary-sage/30'}`}>
                  <MinimalIcon icon="bolt" size={16} className="sm:scale-125" color="inherit" />
                </div>
                <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-[0.4em] text-text-sage/40 group-hover:text-text-sage">High Impact</span>
              </label>
              <InfoTooltip content="Designating an intention as 'High Impact' prioritizes it in the AI Coach's feedback loop and increases its weight in your overall Coherence Score." />
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleDailyProtocol}
                className={`flex items-center gap-3 px-6 py-3 sm:px-10 sm:py-4 rounded-full border-2 transition-all duration-300 ${isDaily
                  ? 'bg-text-sage text-white border-text-sage dark:bg-stone-light dark:text-text-sage shadow-lg'
                  : 'bg-primary-sage/60 dark:bg-white/5 border-secondary-sage/40 text-text-sage/40 hover:border-text-sage/40'
                  }`}
              >
                <div className={`p-1 rounded-md ${isDaily ? 'bg-white/20' : 'bg-primary-sage'}`}>
                   <MinimalIcon icon="calendar" size={14} color="inherit" />
                </div>
                <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-widest">{isDaily ? 'Daily habit' : 'Make it daily'}</span>
              </button>
              <InfoTooltip content="Marking this as 'Daily' integrates it into your daily architecture log. This is reserved for consistent protocols that require high-frequency repetition to shift identity." />
            </div>
          </div>
        </div>

        <div className="px-2 sm:px-6 space-y-2">
          <label htmlFor="goalId" className="text-[11px] font-black uppercase tracking-[0.25em] text-accent-sage">Supports which 90-day goal?</label>
          {areaGoals.length ? (
            <select
              id="goalId" name="goalId" value={formItem.goalId || ''} onChange={handleInputChange}
              className="w-full bg-white dark:bg-stone-dark border border-secondary-sage/30 px-5 py-4 rounded-2xl text-sm outline-none text-text-sage dark:text-stone-light"
            >
              <option value="">Not linked to a goal</option>
              {areaGoals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          ) : (
            <p className="text-sm text-text-sage/60 dark:text-stone-light/60">No 90-day goal for {area.title} yet. Set one on the Plan page, then link this intention to it.</p>
          )}
        </div>

        {isCareer && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 px-6 lg:px-10 animate-in slide-in-from-top-2">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/30 ml-4">Entity Selection</label>
              <select
                name="linkedEntityId"
                value={formItem.linkedEntityId || ''}
                onChange={handleInputChange}
                className="w-full bg-white dark:bg-stone-dark border border-secondary-sage/20 p-5 rounded-full text-xs font-black uppercase tracking-widest outline-none text-text-sage dark:text-stone-light shadow-sm"
              >
                <option value="">No Entity Linked</option>
                {(area.careerEntities || []).map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.type})</option>
                ))}
              </select>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/30 ml-4">Revenue Target</label>
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl font-black text-text-sage/20">$</span>
                <input
                  type="number"
                  name="revenueTarget"
                  value={formItem.revenueTarget || 0}
                  onChange={handleInputChange}
                  placeholder="Target Revenue..."
                  className="w-full bg-white dark:bg-stone-dark border border-secondary-sage/20 p-5 pl-12 rounded-full text-xl font-black outline-none text-text-sage dark:text-stone-light shadow-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Vision & Action Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-14">
          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center space-x-4 sm:space-x-6 ml-6 sm:ml-10 opacity-30">
              <MinimalIcon icon="spiritual" size={20} className="sm:scale-125" />
              <h4 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.5em]">What I want</h4>
              <InfoTooltip content="Describe the specific outcome as if it has already occurred. Use present tense to collapse the timeline." />
            </div>
            <textarea
              name="result" value={formItem.result} onChange={handleInputChange}
              className="w-full h-44 sm:h-56 p-8 sm:p-12 rounded-[40px] sm:rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-base sm:text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="Describe it as if it\'s already true. e.g. I feel strong and run 5 km easily."
            />
          </div>

          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center space-x-4 sm:space-x-6 ml-6 sm:ml-10 opacity-30">
              <MinimalIcon icon="bolt" size={20} className="sm:scale-125" />
              <h4 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.5em]">What I'll do</h4>
              <InfoTooltip content="The single high-leverage action that will force the vision into reality. Focus on consistency over intensity." />
            </div>
            <textarea
              name="action" value={formItem.action} onChange={handleInputChange}
              className="w-full h-44 sm:h-56 p-8 sm:p-12 rounded-[40px] sm:rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-base sm:text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="The small action I\'ll repeat. e.g. A 20-minute walk after lunch."
            />
          </div>

          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center space-x-4 sm:space-x-6 ml-6 sm:ml-10 opacity-30">
              <MinimalIcon icon="thought" size={20} className="sm:scale-125" />
              <h4 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.5em]">What I believe</h4>
            </div>
            <textarea
              name="thought" value={formItem.thought} onChange={handleInputChange}
              className="w-full h-44 sm:h-56 p-8 sm:p-12 rounded-[40px] sm:rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-base sm:text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="The belief that helps. e.g. I am someone who keeps promises to myself."
            />
          </div>

          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 ml-6 sm:ml-10 mr-6 sm:mr-14">
              <div className="flex items-center space-x-4 sm:space-x-6 opacity-30">
                <MinimalIcon icon="feeling" size={20} className="sm:scale-125" />
                <h4 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.5em]">How I want to feel</h4>
              </div>
              <button type="button" onClick={() => setShowAtlas(true)} className="flex items-center gap-3 px-5 py-2 bg-primary-sage/60 dark:bg-white/5 border border-accent-gold/20 rounded-full text-[9px] font-black uppercase tracking-widest text-accent-gold hover:bg-accent-gold/10 transition-all shadow-sm w-fit">
                <MinimalIcon icon="star" size={12} color="inherit" />
                <span>Open Atlas</span>
              </button>
            </div>
            <textarea
              name="feeling" value={formItem.feeling} onChange={handleInputChange}
              className="w-full h-44 sm:h-56 p-8 sm:p-12 rounded-[40px] sm:rounded-[64px] bg-white dark:bg-stone-dark border-2 border-transparent shadow-[0_32px_64px_rgba(0,0,0,0.05)] focus:border-secondary-sage outline-none resize-none transition-all text-base sm:text-lg font-medium text-text-sage dark:text-stone-light leading-relaxed"
              placeholder="Calm, confident, proud..."
            />
          </div>
        </div>

        <div className="flex justify-center">
          <button type="button" onClick={() => setShowMore(v => !v)} aria-expanded={showMore} className="text-xs font-black uppercase tracking-widest text-accent-sage">
            {showMore ? 'Hide affirmations, date and milestones' : 'Add affirmations, a date or milestones'}
          </button>
        </div>

        {showMore && (<>
        {/* AFFIRMATION PROTOCOLS */}
        <section className="space-y-10 sm:space-y-12 bg-[#FDFBF7] dark:bg-black/20 p-8 sm:p-20 rounded-[48px] sm:rounded-[80px] border border-accent-gold/20 shadow-inner">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-4 sm:mb-6">
            <div className="flex items-center space-x-6 sm:space-x-8">
              <div className="p-5 sm:p-6 bg-accent-gold/10 rounded-[28px] sm:rounded-[32px] shadow-xl border border-accent-gold/10 shrink-0">
                <MinimalIcon icon="star" size={28} className="sm:scale-125" color="text-accent-gold" />
              </div>
              <div className="text-center sm:text-left">
                <h4 className="text-base sm:text-lg font-header font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] text-text-sage dark:text-stone-light">Affirmations</h4>
                <p className="text-[9px] sm:text-[11px] font-black text-accent-gold/50 uppercase tracking-[0.5em] sm:tracking-[0.6em] mt-1 sm:mt-2">Short statements to read each morning</p>
              </div>
            </div>
            {AI_ENABLED && <button
              type="button"
              onClick={handleAiAffirmations}
              disabled={isGeneratingAffirmations || !formItem.result.trim()}
              className="group flex items-center gap-4 sm:gap-6 px-10 py-5 sm:px-16 sm:py-7 bg-white dark:bg-stone-dark text-accent-gold border-2 border-accent-gold/40 rounded-full text-[10px] sm:text-[12px] font-black uppercase tracking-widest sm:tracking-[0.4em] shadow-2xl hover:bg-accent-gold hover:text-white transition-all disabled:opacity-50"
            >
              <MinimalIcon icon="star" size={16} className="sm:scale-125 group-hover:rotate-12 transition-transform" color="inherit" />
              <span>Forge AI Affirmations</span>
            </button>}
            {!AI_ENABLED && (
              <button
                type="button"
                onClick={fillStarterAffirmations}
                disabled={!formItem.result.trim()}
                className="px-8 py-4 bg-white dark:bg-stone-dark text-accent-gold border-2 border-accent-gold/40 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-accent-gold hover:text-white transition-all disabled:opacity-40"
              >
                Suggest starters from what I wrote
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-10">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-4">
                <textarea
                  value={formItem.affirmations?.[i] || ''}
                  onChange={e => handleAffirmationChange(i, e.target.value)}
                  placeholder={`Affirmation ${i + 1}`}
                  className="w-full h-32 sm:h-40 p-6 sm:p-10 rounded-[32px] sm:rounded-[48px] bg-white dark:bg-stone-dark border border-secondary-sage/10 text-xs sm:text-[14px] font-medium leading-relaxed italic outline-none focus:border-accent-gold/30 shadow-lg resize-none text-text-sage dark:text-stone-light"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Date and Milestones - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-14">
          <div className="space-y-6 sm:space-y-10">
            <div className="flex items-center space-x-4 sm:space-x-6 ml-6 sm:ml-10 opacity-30">
              <MinimalIcon icon="calendar" size={20} className="sm:scale-125" />
              <h4 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.5em]">Target date</h4>
            </div>
            <div className="bg-white dark:bg-stone-dark p-10 sm:p-16 rounded-[48px] sm:rounded-[72px] border border-secondary-sage/10 shadow-2xl flex flex-col items-center justify-center relative group min-h-[160px]">
              <div className="absolute inset-0 blueprint-grid opacity-[0.03] pointer-events-none"></div>

              {!isDaily ? (
                <div className="w-full flex flex-col items-center justify-center space-y-4 animate-in fade-in zoom-in-95">
                  <input
                    type="date" name="goalDate" value={formItem.goalDate} onChange={handleInputChange}
                    className="w-full max-w-xs bg-primary-sage/40 dark:bg-black/20 px-8 py-4 rounded-full text-base sm:text-xl font-black tracking-widest outline-none border border-secondary-sage/10 text-center transition-all text-text-sage dark:text-stone-light focus:border-accent-sage"
                  />
                  <button
                    type="button" onClick={toggleDailyProtocol}
                    className="text-[9px] font-black text-accent-sage uppercase tracking-[0.4em] hover:text-text-sage transition-colors"
                  >
                    Make it a daily habit
                  </button>
                </div>
              ) : (
                <button
                  type="button" onClick={toggleDailyProtocol}
                  className="w-full flex flex-col items-center justify-center space-y-4 animate-in fade-in zoom-in-95 group/toggle"
                >
                  <span className="text-base sm:text-xl font-black tracking-[0.4em] sm:tracking-[0.5em] text-text-sage dark:text-stone-light uppercase group-hover/toggle:text-accent-sage transition-colors">Daily habit</span>
                  <span className="text-[9px] font-black text-text-sage/30 uppercase tracking-[0.4em]">Tap to set a date instead</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-6 sm:space-y-10">
            <div className="flex items-center space-x-4 sm:space-x-6 ml-6 sm:ml-10 opacity-30">
              <MinimalIcon icon="career" size={20} className="sm:scale-125" />
              <h4 className="text-[11px] sm:text-[13px] font-header font-black text-text-sage dark:text-stone-light uppercase tracking-[0.4em] sm:tracking-[0.5em]">Milestones</h4>
            </div>
            <div className="bg-white dark:bg-stone-dark p-8 sm:p-16 rounded-[48px] sm:rounded-[72px] border border-secondary-sage/10 shadow-2xl space-y-6 sm:space-y-8">
              <input
                value={milestoneLabel}
                onChange={e => setMilestoneLabel(e.target.value)}
                placeholder="Milestone, e.g. First 5 km run"
                className="w-full bg-primary-sage/40 dark:bg-black/20 px-8 py-5 sm:px-10 sm:py-6 rounded-[24px] sm:rounded-[32px] text-xs sm:text-sm font-black outline-none border border-secondary-sage/10 text-text-sage dark:text-stone-light shadow-inner"
              />
              <input
                type="date" value={milestoneDate} onChange={e => setMilestoneDate(e.target.value)}
                className="w-full bg-primary-sage/40 dark:bg-black/20 px-8 py-5 sm:px-10 sm:py-6 rounded-[24px] sm:rounded-[32px] text-xs sm:text-sm font-black outline-none border border-secondary-sage/10 text-text-sage dark:text-stone-light shadow-inner"
              />
              <button
                type="button"
                onClick={handleAddMilestone}
                className="w-full py-6 sm:py-8 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[32px] sm:rounded-[40px] text-[10px] sm:text-[12px] font-black uppercase tracking-[0.4em] sm:tracking-[0.5em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
              >
                Add milestone
              </button>
            </div>
          </div>
        </div>
        </>)}

        <div className="pt-16 sm:pt-24 flex justify-center pb-12 sm:pb-20">
          <button
            type="button" onClick={() => handleAddItem()}
            className="w-full max-w-2xl py-10 sm:py-12 bg-[#3A413A] dark:bg-stone-light text-white dark:text-[#3A413A] rounded-[40px] sm:rounded-[56px] text-[15px] sm:text-[18px] font-black uppercase tracking-[0.5em] sm:tracking-[0.7em] shadow-[0_48px_96px_rgba(0,0,0,0.2)] hover:scale-105 active:scale-95 transition-all"
          >
            {editingId ? 'Save changes' : 'Save intention'}
          </button>
        </div>
      </section>

      {/* Manifestation Ledger Section - Responsive List */}
      <section className="space-y-12 sm:space-y-16 pt-24 sm:pt-32 border-t-2 border-secondary-sage/10 relative">
        <div className="px-2 flex items-center space-x-6 sm:space-x-10">
          <div className="w-16 sm:w-24 h-[1.5px] bg-secondary-sage/40"></div>
          <h3 className="text-lg sm:text-xl font-header font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.6em] sm:tracking-[0.8em]">Your intentions</h3>
        </div>

        {area.items.length === 0 ? (
          <div className="py-32 sm:py-40 text-center bg-white dark:bg-stone-dark/30 rounded-[48px] sm:rounded-[80px] border-4 border-dashed border-secondary-sage/40 px-6 sm:px-10">
            <p className="text-xl sm:text-2xl font-black text-text-sage/10 uppercase tracking-[0.6em] sm:tracking-[0.8em]">No intentions yet</p>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-12">
            {area.items.map((item) => {
              const statusConfig = getStatusConfig(item.status);
              return (
                <div key={item.id} className="bg-white dark:bg-stone-dark p-8 sm:p-16 lg:p-20 rounded-[40px] sm:rounded-[80px] border border-secondary-sage/20 shadow-sm transition-all hover:shadow-[0_48px_96px_rgba(0,0,0,0.08)] group relative overflow-hidden">
                  <div className={`absolute top-0 left-0 bottom-0 w-3 sm:w-4 ${statusConfig.color}`}></div>

                  <div className="flex flex-col lg:flex-row items-start gap-12 sm:gap-20">
                    <div className="flex-1 space-y-10 sm:space-y-12 pl-4 sm:pl-10">
                      <div className="space-y-6 sm:space-y-8">
                        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                          {item.isHighImpact && <span className="text-accent-coral text-xl sm:text-2xl animate-pulse">★</span>}
                          {goalTitle(item.goalId) && (
                            <span className="rounded-full px-4 py-2 bg-accent-sage/15 text-accent-sage text-[11px] font-black">Goal: {goalTitle(item.goalId)}</span>
                          )}
                          <div className="ml-auto flex items-center gap-3">
                            <span className="text-[8px] sm:text-[10px] font-black text-text-sage/20 uppercase tracking-widest">{item.goalDate === 'Daily' ? 'Daily' : `By ${item.goalDate}`}</span>
                          </div>
                        </div>
                        <h4 className="text-2xl sm:text-4xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase leading-tight tracking-tight">{item.result}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 pt-4 sm:pt-6">
                          <div className="space-y-2 sm:space-y-3">
                            <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-text-sage/30">Action</p>
                            <p className="text-sm sm:text-lg font-medium opacity-70 italic text-text-sage dark:text-stone-light">"{item.action}"</p>
                          </div>
                          <div className="space-y-2 sm:space-y-3">
                            <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-text-sage/30">Feeling</p>
                            <p className="text-sm sm:text-lg font-medium opacity-70 italic text-text-sage dark:text-stone-light">"{item.feeling}"</p>
                          </div>
                        </div>
                      </div>

                      {item.affirmations && item.affirmations.some(a => a.trim()) && (
                        <div className="pt-8 sm:pt-10 border-t border-secondary-sage/10 space-y-4 sm:space-y-6">
                          <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.5em] sm:tracking-[0.6em] text-accent-gold/60">Affirmations</p>
                          <div className="flex flex-col gap-3 sm:gap-4">
                            {item.affirmations.filter(a => a.trim()).map((a, i) => (
                              <p key={i} className="text-xs sm:text-[15px] font-medium italic text-text-sage/60 dark:text-stone-light/50 border-l-2 sm:border-l-3 border-accent-gold/10 pl-6 sm:pl-8 py-1 sm:py-1.5">"{a}"</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.milestones && item.milestones.length > 0 && (
                        <div className="pt-8 sm:pt-10 space-y-4 sm:space-y-6">
                          <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.5em] sm:tracking-[0.6em] text-text-sage/30">Milestones</p>
                          <div className="flex flex-wrap gap-4 sm:gap-6">
                            {item.milestones.map(m => (
                              <div key={m.id} className="bg-primary-sage/40 dark:bg-white/5 border border-secondary-sage/20 rounded-[24px] sm:rounded-3xl px-5 py-3 sm:px-8 sm:py-4 flex items-center gap-3 sm:gap-5">
                                <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${getStatusConfig(m.status).color}`}></div>
                                <span className="text-[11px] sm:text-[13px] font-black text-text-sage/60 dark:text-stone-light">{m.label}</span>
                                <span className="text-[8px] sm:text-[10px] font-black opacity-20 dark:text-stone-light/20">{new Date(m.targetDate).toLocaleDateString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-row lg:flex-col gap-4 sm:gap-6 shrink-0 lg:pr-6 w-full lg:w-auto justify-center">
                      <button onClick={() => handleEditItem(item)} className="p-6 sm:p-8 bg-primary-sage/60 dark:bg-white/5 rounded-[24px] sm:rounded-[32px] text-text-sage/30 hover:text-accent-sage transition-all hover:scale-110 active:scale-95 shadow-lg flex-1 sm:flex-none flex items-center justify-center">
                        <MinimalIcon icon="edit" size={24} className="sm:scale-125" />
                      </button>
                      <button onClick={() => handleDeleteItem(item.id)} className="p-6 sm:p-8 bg-primary-sage/60 dark:bg-white/5 rounded-[24px] sm:rounded-[32px] text-text-sage/30 hover:text-accent-coral transition-all hover:scale-110 active:scale-95 shadow-lg flex-1 sm:flex-none flex items-center justify-center">
                        <MinimalIcon icon="trash" size={24} className="sm:scale-125" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Horizon Label Footer - Desktop only or small fix */}
      <div className="hidden sm:flex justify-end px-10 pt-20">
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

      {/* Atlas Modal - Responsive */}
      {showAtlas && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setShowAtlas(false)}></div>
          <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[40px] sm:rounded-[56px] shadow-2xl border border-accent-sage/10 h-[85vh] flex flex-col animate-in zoom-in-95">
            <header className="p-8 sm:p-10 border-b border-secondary-sage/10 flex flex-col sm:flex-row items-center justify-between gap-6 shrink-0">
              <h3 className="text-[12px] font-header font-black uppercase tracking-[0.4em] text-text-sage dark:text-stone-light">Emotional Atlas</h3>
              <input type="text" placeholder="SEARCH..." value={atlasSearch} onChange={(e) => setAtlasSearch(e.target.value)} className="w-full sm:w-64 bg-primary-sage dark:bg-black/20 border border-secondary-sage/40 rounded-2xl px-6 py-3 text-[10px] outline-none text-text-sage dark:text-stone-light" />
              <button onClick={() => setShowAtlas(false)} className="hidden sm:block p-4 rounded-2xl bg-primary-sage dark:bg-white/5 text-text-sage/20 hover:text-rose-500 transition-all"><MinimalIcon icon="close" size={20} /></button>
            </header>
            <div className="flex-1 overflow-y-auto p-6 sm:p-10 custom-scrollbar grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {atlasEmotions.map(([name, definition]) => (
                <button key={name} title={definition} onClick={() => {
                  const current = formItem.feeling;
                  const next = current ? `${current}, ${name}` : name;
                  setFormItem(prev => ({ ...prev, feeling: next }));
                  setShowAtlas(false);
                }} className="p-4 rounded-2xl bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 hover:border-accent-sage text-left text-[10px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light transition-colors">{name}</button>
              ))}
            </div>
            <div className="p-6 border-t border-secondary-sage/10 sm:hidden">
              <button onClick={() => setShowAtlas(false)} className="w-full py-4 bg-text-sage text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">Close Atlas</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntentionForm;
