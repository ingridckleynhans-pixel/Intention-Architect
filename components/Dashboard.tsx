
// @ts-nocheck
import React, { useState, useMemo, useEffect } from 'react';
import { AppState, IntentionArea, CategoryId, ArchitectureLog, CareerEntity, MetricGauge, GapAnalysis, StrategicIntervention, MetricType, IntentionItem } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { analyzeSentiment, calculateMasterCoherence } from '../services/coherenceEngine';
import { getGapAnalysis, getStrategicGuidance } from '../services/geminiService';
import MinimalIcon from './MinimalIcon';
import CoherenceDisplay from './CoherenceDisplay';
import ArchitectureLogForm from './ArchitectureLog';
import VoiceConsultant from './VoiceConsultant';
import { PERSONA_DATA, EMOTION_DICTIONARY } from '../constants';

interface DashboardProps {
  state: AppState;
  onNavigate: (id: string) => void;
  onToggleDarkMode: () => void;
  isDarkMode: boolean;
  onSaveLog: (log: ArchitectureLog, gratitudeContent?: string) => void;
  onToggleDailyCommit?: (areaId: string, itemId: string) => void;
  onBatchDailyCommit?: (areaIds: string[], itemIds: string[]) => void;
  onIntegrateIntervention?: (areaId: string, itemId: string, text: string) => void;
  onIncrementStreak?: () => void;
  onMarkIntroSeen?: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate, onToggleDarkMode, isDarkMode, onSaveLog, onBatchDailyCommit, onIntegrateIntervention, onIncrementStreak, onMarkIntroSeen }) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [gaps, setGaps] = useState<GapAnalysis[]>([]);
  const [interventions, setInterventions] = useState<StrategicIntervention[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState(false);
  const [activeAffirmationIndex, setActiveAffirmationIndex] = useState(0);
  const [integratingId, setIntegratingId] = useState<string | null>(null);
  const [showMantraPortal, setShowMantraPortal] = useState(false);

  // Debrief States
  const [visionaryMilestones, setVisionaryMilestones] = useState<string[]>([]);
  const [showBloom, setShowBloom] = useState(false);
  const [celebrationAcknowledged, setCelebrationAcknowledged] = useState(false);

  const activePersonaId = state.activePersonaId || 'architect';
  const activePersona = PERSONA_DATA.find(p => p.id === activePersonaId) || PERSONA_DATA[0];

  const isAfterSixPM = useMemo(() => new Date().getHours() >= 18, []);
  const areas = (Object.values(state.areas) as IntentionArea[]).filter(area => area.visible);
  
  // Aggregate all affirmations from all items in all areas
  const allAffirmations = useMemo(() => {
    return Object.values(state.areas).flatMap(area => 
      area.items.flatMap(item => (item.affirmations || []).map(a => ({ 
        text: a, 
        area: area.title, 
        icon: area.icon,
        intention: item.result
      })))
    );
  }, [state.areas]);

  useEffect(() => {
    if (allAffirmations.length > 0) {
      const interval = setInterval(() => {
        setActiveAffirmationIndex(prev => (prev + 1) % allAffirmations.length);
      }, 8000);
      return () => clearInterval(interval);
    }
  }, [allAffirmations.length]);

  const careerArea = state.areas[CategoryId.CAREER];
  const careerEntities = useMemo(() => careerArea?.careerEntities || [], [careerArea]);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(() => {
    return careerEntities.find(e => e.isPriority)?.id || careerEntities[0]?.id || null;
  });

  const activeEntity = useMemo(() => 
    careerEntities.find(e => e.id === selectedEntityId) || careerEntities[0]
  , [careerEntities, selectedEntityId]);

  const latestCoherence = state.architectureLogs.length > 0 
    ? state.architectureLogs[state.architectureLogs.length - 1].coherenceScore 
    : 0;

  useEffect(() => {
    const runAudit = async () => {
      setIsAnalyzing(true);
      try {
        const [foundGaps, foundInterventions] = await Promise.all([
          getGapAnalysis(state),
          getStrategicGuidance(state)
        ]);
        setGaps(foundGaps);
        setInterventions(foundInterventions);
      } catch (err) {
        console.error("Audit failure", err);
      } finally {
        setIsAnalyzing(false);
      }
    };
    runAudit();
  }, [state.areas]);

  const handleLogArchitecture = async (
    logData: Omit<ArchitectureLog, 'id' | 'coherenceScore' | 'sentimentScore' | 'userId'>, 
    completedDailyIds: string[],
    gratitudeContent?: string
  ) => {
    setIsCalculating(true);
    const sentiment = await analyzeSentiment(logData.brainDump, state);
    const logTemplate: ArchitectureLog = { ...logData, id: '', coherenceScore: 0, sentimentScore: sentiment, userId: state.user?.id || '' };
    const coherence = await calculateMasterCoherence(state, logTemplate);
    onSaveLog({ ...logData, userId: state.user?.id || '', id: Date.now().toString(), sentimentScore: sentiment, coherenceScore: coherence }, gratitudeContent);
    setIsCalculating(false);
    setShowLogForm(false);
  };

  const handleIntegrate = (it: StrategicIntervention) => {
    setIntegratingId(it.itemId);
    // Optimistic UI: remove immediately for smoother feel
    setInterventions(prev => prev.filter(item => item.itemId !== it.itemId));
    
    if (onIntegrateIntervention) {
      onIntegrateIntervention(it.areaId, it.itemId, it.intervention);
    }
    
    setTimeout(() => {
      setIntegratingId(null);
    }, 800);
  };

  const toggleVisionaryMilestone = (m: string) => {
    setVisionaryMilestones(prev => {
      const next = prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m];
      if (next.length === 3 && !celebrationAcknowledged) {
        setShowBloom(true);
        onIncrementStreak?.();
        setCelebrationAcknowledged(true);
        setTimeout(() => setShowBloom(false), 3000);
      } else if (next.length < 3) setCelebrationAcknowledged(false);
      return next;
    });
  };

  const isGuardian = activePersonaId === 'guardian';
  const isVisionary = activePersonaId === 'visionary';

  const chartData = areas.map(area => ({ subject: area.title, score: area.alignmentScore, fullMark: 100 }));
  const SAGE_COLORS = ['#889689', '#A2B1A3', '#BCCABF', '#717D72', '#5A635B'];

  return (
    <div className={`transition-all duration-1000 relative ${showBloom ? 'animate-bloom-pulse' : ''} 
      ${isGuardian ? 'space-y-24 sm:space-y-32 lg:space-y-48 pb-40' : 'space-y-12 sm:space-y-16 lg:space-y-24'}`}>
      
      <VoiceConsultant state={state} onSpeakingStateChange={setIsVoiceSpeaking} onMarkIntroSeen={onMarkIntroSeen} />

      {showBloom && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 pointer-events-none animate-in fade-in duration-500">
           <div className="bg-white/80 dark:bg-black/80 backdrop-blur-md px-12 py-8 rounded-[40px] border-2 border-accent-gold shadow-[0_0_100px_rgba(212,175,55,0.4)] text-center max-w-sm">
              <p className="text-3xl font-header font-black text-accent-gold uppercase tracking-tighter">Identity Integrated</p>
           </div>
        </div>
      )}

      {/* MANTRA PORTAL MODAL */}
      {showMantraPortal && (
        <div className="fixed inset-0 z-[1001] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-stone-dark/90 backdrop-blur-xl" onClick={() => setShowMantraPortal(false)}></div>
           <div className="relative w-full max-w-4xl bg-white dark:bg-stone-dark rounded-[56px] shadow-2xl border border-accent-gold/20 flex flex-col animate-in zoom-in-95 duration-500 h-[80vh]">
              <header className="p-8 sm:p-12 border-b border-accent-gold/10 flex items-center justify-between shrink-0">
                 <div className="space-y-2">
                    <h2 className="text-xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Affirmation Archive</h2>
                    <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.4em]">Active Identity Transmissions</p>
                 </div>
                 <button onClick={() => setShowMantraPortal(false)} className="p-4 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/40 hover:text-accent-coral transition-all">
                    <MinimalIcon icon="close" size={24} />
                 </button>
              </header>
              <div className="flex-1 overflow-y-auto p-8 sm:p-12 space-y-6 custom-scrollbar">
                 {allAffirmations.length === 0 ? (
                   <div className="py-20 text-center opacity-30">
                      <p className="text-xl font-black uppercase tracking-widest">No generated mantras active.</p>
                      <p className="text-xs font-bold mt-4 uppercase tracking-[0.4em]">Anchor intentions and use 'AI Recalibrate' to generate.</p>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {allAffirmations.map((aff, i) => (
                        <div key={i} className="p-8 rounded-[40px] bg-primary-sage/30 dark:bg-white/5 border border-accent-gold/10 shadow-sm space-y-4 hover:border-accent-gold transition-colors">
                           <div className="flex items-center gap-3 opacity-40">
                              <MinimalIcon icon={aff.icon} size={14} color="text-accent-gold" />
                              <span className="text-[8px] font-black uppercase tracking-widest text-accent-gold">{aff.area}</span>
                           </div>
                           <p className="text-lg font-accent italic text-text-sage dark:text-stone-light leading-relaxed">"{aff.text}"</p>
                           <p className="text-[8px] font-bold text-text-sage/30 uppercase tracking-widest">Target: {aff.intention}</p>
                        </div>
                      ))}
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      <header className={`flex flex-col md:flex-row items-center md:items-start justify-between gap-12 transition-all duration-700 ${isGuardian ? 'lg:px-12' : ''}`}>
        <div className="text-center md:text-left space-y-8 flex-1 w-full">
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-6xl lg:text-8xl font-header font-black uppercase tracking-tighter leading-[0.85] transition-colors duration-700" style={{ color: activePersona.color }}>
              {activePersona.tagline.toUpperCase()}
            </h2>
            <div className="flex items-center justify-center md:justify-start space-x-6">
              <div className="w-16 h-[1.5px]" style={{ backgroundColor: `${activePersona.color}40` }}></div>
              <p className="text-[11px] font-black uppercase tracking-[0.5em]" style={{ color: `${activePersona.color}90` }}>{activePersona.name} Active</p>
            </div>
          </div>
          
          <div className="bg-white/50 dark:bg-stone-dark/40 border-l-4 p-8 rounded-r-3xl shadow-sm" style={{ borderColor: activePersona.color }}>
            <p className="text-xl sm:text-2xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light">
              "{activePersona.daily_prompt}"
            </p>
          </div>
        </div>
        
        <div className="shrink-0 w-full sm:w-auto space-y-4">
          <button 
            onClick={() => setShowLogForm(!showLogForm)} 
            className="w-full sm:w-auto text-white px-16 py-8 rounded-full shadow-xl transition-all font-black text-[13px] uppercase tracking-[0.4em] hover:scale-105 active:scale-95 flex items-center justify-center gap-4"
            style={{ backgroundColor: activePersona.color }}
          >
             <span className="opacity-40 text-xl">{showLogForm ? '✕' : '+'}</span>
             <span>{showLogForm ? 'CLOSE AUDIT' : 'NEW AUDIT'}</span>
          </button>
          {allAffirmations.length > 0 && (
             <button 
              onClick={() => setShowMantraPortal(true)}
              className="w-full sm:w-auto bg-white/50 dark:bg-stone-dark/50 border border-accent-gold/20 text-accent-gold px-16 py-4 rounded-full shadow-sm transition-all font-black text-[10px] uppercase tracking-[0.4em] hover:bg-accent-gold hover:text-white flex items-center justify-center gap-3"
             >
                <MinimalIcon icon="star" size={14} color="inherit" />
                <span>AFFIRMATION PORTAL</span>
             </button>
          )}
        </div>
      </header>

      {/* AFFIRMATION STREAM (Identity Transmissions) */}
      {allAffirmations.length > 0 && (
        <section className={`animate-in slide-in-from-bottom-2 duration-1000 ${isGuardian ? 'lg:px-12' : ''}`}>
           <div className="px-4 flex items-center space-x-6 mb-8">
              <div className="w-12 h-[1px] bg-accent-gold/30"></div>
              <h3 className="text-[10px] font-header font-black text-accent-gold/60 uppercase tracking-[0.8em]">Identity Transmissions</h3>
           </div>
           <div 
             onClick={() => setShowMantraPortal(true)}
             className="bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[56px] border border-accent-gold/20 shadow-2xl relative overflow-hidden h-[300px] flex items-center justify-center group cursor-pointer hover:border-accent-gold/40 transition-all"
           >
              <div className="absolute inset-0 gold-gradient-bg opacity-50"></div>
              <div className="absolute top-8 left-8 flex items-center gap-4 opacity-40">
                 <MinimalIcon icon={allAffirmations[activeAffirmationIndex].icon} size={18} color="text-accent-gold" />
                 <span className="text-[8px] font-black uppercase tracking-widest text-accent-gold">{allAffirmations[activeAffirmationIndex].area} Blueprint</span>
              </div>
              <p key={activeAffirmationIndex} className="text-2xl sm:text-4xl font-header font-black text-text-sage dark:text-stone-light text-center leading-tight uppercase tracking-tighter animate-in fade-in slide-in-from-bottom-4 duration-1000 max-w-3xl px-4">
                 "{allAffirmations[activeAffirmationIndex].text}"
              </p>
              <div className="absolute bottom-10 flex gap-2">
                 {allAffirmations.slice(0, Math.min(allAffirmations.length, 10)).map((_, i) => (
                   <div key={i} className={`h-1 rounded-full transition-all duration-500 ${activeAffirmationIndex === i ? 'w-8 bg-accent-gold' : 'w-1 bg-accent-gold/20'}`} />
                 ))}
              </div>
              <div className="absolute bottom-8 right-10 opacity-0 group-hover:opacity-100 transition-opacity">
                 <p className="text-[8px] font-black uppercase tracking-widest text-accent-gold">Open Archive →</p>
              </div>
           </div>
        </section>
      )}

      {isAfterSixPM && (
        <section className={`animate-in slide-in-from-bottom-4 duration-1000 ${isGuardian ? 'lg:px-12' : ''}`}>
           <div className={`bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[56px] border shadow-2xl relative overflow-hidden group transition-all duration-1000`} style={{ borderColor: `${activePersona.color}30` }}>
              <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
                 <div className="space-y-8 flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-4">
                       <div className="p-3 rounded-2xl bg-primary-sage dark:bg-white/5" style={{ color: activePersona.color }}>
                          <MinimalIcon icon="gratitude" size={24} color="inherit" />
                       </div>
                       <h3 className="text-xs font-header font-black uppercase tracking-[0.5em] text-text-sage/40 dark:text-stone-light/40">Daily Refined Debrief</h3>
                    </div>
                    <h4 className="text-2xl sm:text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase leading-tight">
                       {activePersonaId === 'architect' && "Did you lay your cornerstone today?"}
                       {activePersonaId === 'visionary' && "Did today’s actions manifest your Future Self?"}
                       {activePersonaId === 'guardian' && "Did you protect your energy today?"}
                    </h4>
                    {isVisionary && (
                       <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-4">
                          {['immediate', 'emergent', 'legacy'].map(m => (
                            <button key={m} onClick={() => toggleVisionaryMilestone(m)} className={`px-6 py-3 rounded-full border-2 text-[9px] font-black uppercase tracking-widest transition-all ${visionaryMilestones.includes(m) ? 'bg-accent-gold border-accent-gold text-white shadow-lg scale-105' : 'border-accent-gold/40 text-accent-gold hover:bg-accent-gold/5'}`}>
                               {m}
                            </button>
                          ))}
                       </div>
                    )}
                 </div>
              </div>
           </div>
        </section>
      )}

      {showLogForm && (
        <div className="animate-in slide-in-from-top-4 duration-500 w-full">
          <ArchitectureLogForm state={state} onSave={handleLogArchitecture} isSaving={isCalculating} />
        </div>
      )}

      {/* STRATEGIC INTERVENTIONS HUD */}
      {interventions.length > 0 && (
        <section className={`space-y-12 ${isGuardian ? 'lg:px-12' : ''}`}>
           <div className="px-4 flex items-center space-x-6">
              <div className="w-12 h-[1px] bg-accent-coral/30"></div>
              <h3 className="text-xs font-header font-black text-accent-coral/60 uppercase tracking-[0.8em]">Strategic Interventions</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {interventions.map((it) => (
                <div key={it.itemId} className="bg-white dark:bg-stone-dark p-12 rounded-[56px] border border-accent-coral/20 shadow-xl relative overflow-hidden group">
                   <div className="absolute top-0 left-0 w-2.5 h-full bg-accent-coral"></div>
                   <div className="space-y-8 relative z-10">
                      <header className="flex justify-between items-start">
                         <div className="px-5 py-2.5 bg-accent-coral/10 rounded-full border border-accent-coral/20">
                           <span className="text-[10px] font-black text-accent-coral uppercase tracking-widest">{it.areaTitle} Calibration</span>
                         </div>
                         <div className="p-3 bg-accent-coral/5 rounded-2xl"><MinimalIcon icon="bolt" size={20} color="text-accent-coral" /></div>
                      </header>
                      <div className="space-y-4">
                         <p className="text-[10px] font-black text-text-sage/30 uppercase tracking-[0.4em] ml-2">Observation</p>
                         <p className="text-[20px] font-header font-black text-text-sage dark:text-stone-light uppercase leading-[1.2] italic">"{it.insight}"</p>
                      </div>
                      <div className="bg-primary-sage/40 dark:bg-black/20 p-8 rounded-[40px] border border-secondary-sage/20 shadow-inner">
                         <p className="text-[9px] font-black uppercase tracking-widest text-text-sage/40 mb-4">Recommended Protocol</p>
                         <p className="text-base font-medium text-text-sage dark:text-stone-light/80 italic leading-relaxed">"{it.intervention}"</p>
                      </div>
                      <button 
                        onClick={() => handleIntegrate(it)} 
                        disabled={integratingId === it.itemId}
                        className={`w-full py-8 bg-accent-coral text-white rounded-[32px] text-[12px] font-black uppercase tracking-[0.4em] shadow-[0_24px_48px_rgba(231,111,81,0.2)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 ${integratingId === it.itemId ? 'opacity-50 grayscale' : ''}`}
                      >
                         {integratingId === it.itemId ? (
                           <>
                             <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                             <span>Integrating Protocol...</span>
                           </>
                         ) : (
                           <span>Integrate Protocol</span>
                         )}
                      </button>
                   </div>
                </div>
              ))}
           </div>
        </section>
      )}

      <div className={isGuardian ? 'lg:px-12' : ''}>
        <CoherenceDisplay score={latestCoherence} lastAffirmation={state.areas[CategoryId.IMMEDIATE]?.affirmations?.[0]} user={state.user} onNavigate={onNavigate} />
      </div>

      {/* EMPIRE PORTFOLIO */}
      {careerEntities.length > 0 && (
        <section className={`space-y-12 ${isGuardian ? 'lg:px-12' : ''}`}>
           <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-secondary-sage/20 pb-8 px-2">
              <div className="flex items-center space-x-6">
                 <h3 className="text-[10px] font-header font-black text-text-sage/30 uppercase tracking-[0.6em]">Empire Hub</h3>
                 <div className="h-6 w-[1.5px] bg-secondary-sage/30"></div>
                 <p className="text-[11px] font-black text-accent-sage uppercase tracking-widest">{activeEntity?.name}</p>
              </div>
              <div className="flex items-center gap-2 bg-white/50 dark:bg-stone-dark/50 p-1.5 rounded-full border border-secondary-sage/30">
                 {careerEntities.map(e => (
                   <button key={e.id} onClick={() => setSelectedEntityId(e.id)} className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${selectedEntityId === e.id ? 'bg-accent-sage text-white shadow-lg' : 'text-text-sage/40 hover:text-text-sage'}`}>
                      {e.name}
                   </button>
                 ))}
              </div>
           </div>
           
           {activeEntity && (
             <div className={`bg-white dark:bg-stone-dark p-10 sm:p-20 rounded-[56px] border border-secondary-sage/20 shadow-xl overflow-hidden relative group transition-all duration-700`} style={{ borderColor: `${activePersona.color}20` }}>
                <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16 relative z-10">
                   <div className="space-y-10 max-w-md text-center lg:text-left w-full">
                      <div className="space-y-6">
                        <div className="bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 px-6 py-2 rounded-full inline-block">
                           <span className="text-[9px] font-black uppercase tracking-[0.4em] text-text-sage/30">{activeEntity.type}</span>
                        </div>
                        <h3 className="text-5xl sm:text-7xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.9]">{activeEntity.name}</h3>
                      </div>
                      <button onClick={() => onNavigate(CategoryId.CAREER)} className="flex items-center justify-center lg:justify-start gap-6 text-[11px] font-black uppercase tracking-[0.5em] group/link mx-auto lg:mx-0" style={{ color: activePersona.color }}>
                        <span>Enter Strategic HUD</span>
                        <span className="transform group-hover/link:translate-x-2 transition-transform">→</span>
                      </button>
                   </div>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 flex-1 min-w-0 w-full">
                      {activeEntity.metrics.growthGoals.slice(0, 4).map(goal => (
                          <div key={goal.id} className="p-8 rounded-[40px] bg-primary-sage/40 dark:bg-white/5 border border-secondary-sage/30 shadow-sm transition-all hover:scale-[1.02]">
                             <div className="flex justify-between items-start mb-6">
                                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-text-sage/40 dark:text-stone-light/30">{goal.label}</p>
                                {goal.isHighImpact && <span className="text-accent-coral text-xs">★</span>}
                             </div>
                             <div className="space-y-4">
                                <span className="text-2xl font-black text-text-sage dark:text-stone-light">{goal.value}<span className="text-[10px] opacity-30 ml-2 uppercase tracking-widest">{goal.unit}</span></span>
                                <div className="h-1.5 w-full bg-secondary-sage/20 rounded-full overflow-hidden">
                                   <div className="h-full transition-all duration-1000" style={{ width: `${Math.min((goal.value/goal.target)*100, 100)}%`, backgroundColor: activePersona.color }} />
                                </div>
                             </div>
                          </div>
                      ))}
                   </div>
                </div>
             </div>
           )}
        </section>
      )}

      {/* ANALYTICS GRID */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 ${isGuardian ? 'lg:px-12' : ''}`}>
        <div className={`bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[56px] border border-secondary-sage/30 shadow-sm transition-all duration-700`} style={{ borderColor: `${activePersona.color}20` }}>
          <h3 className="text-[10px] font-header font-black text-text-sage/20 uppercase tracking-[0.8em] mb-12">Trajectory Dist.</h3>
          <div className="h-[300px] sm:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: -10, right: 10 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="subject" type="category" width={80} tick={{ fill: isDarkMode ? '#E5E7E5' : '#3A413A', fontSize: 7, fontWeight: 900 }} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: isDarkMode ? '#2A2C2A' : '#F8F9F8' }} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={12}>
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={SAGE_COLORS[index % SAGE_COLORS.length]} fillOpacity={0.8} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={`bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[56px] border border-secondary-sage/30 shadow-sm transition-all duration-700`} style={{ borderColor: `${activePersona.color}20` }}>
          <h3 className="text-[10px] font-header font-black text-text-sage/20 uppercase tracking-[0.8em] mb-12">Alignment Web</h3>
          <div className="h-[300px] sm:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                <PolarGrid stroke={isDarkMode ? "#333" : "#eee"} />
                <PolarAngleAxis dataKey="subject" tick={(props) => <text {...props} dy={4} fill={isDarkMode ? '#E5E7E5' : '#3A413A'} fontSize={6} fontWeight={900} textAnchor="middle" className="uppercase tracking-widest">{props.payload.value}</text>} />
                <Radar name="Alignment" dataKey="score" stroke={activePersona.color} fill={activePersona.color} fillOpacity={0.1} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
