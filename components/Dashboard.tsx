// @ts-nocheck
import React, { useState, useMemo, useEffect } from 'react';
import { CategoryId, GapAnalysis, StrategicIntervention } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { analyzeSentiment, calculateMasterCoherence } from '../services/coherenceEngine';
import { getGapAnalysis, getStrategicGuidance, getIdentityTransmission } from '../services/geminiService';
import MinimalIcon from './MinimalIcon';
import CoherenceDisplay from './CoherenceDisplay';
import ArchitectureLogForm from './ArchitectureLog';
import VoiceConsultant from './VoiceConsultant';
import { AI_ENABLED } from '../services/aiClient';
import SomaticHUD from './SomaticHUD';
import { PERSONA_DATA, EMOTION_DICTIONARY } from '../constants';
import { useAppStore } from '../store';
import VagalAmbientBackground from './VagalAmbientBackground';
import InfoTooltip from './InfoTooltip';

interface DashboardProps {
  onNavigate: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const store = useAppStore();
  const { handleSaveArchitectureLog: onSaveLog, handleBatchDailyCommit: onBatchDailyCommit, handleIntegrateIntervention: onIntegrateIntervention, handleMarkIntroSeen: onMarkIntroSeen } = store;
  const isDarkMode = store.darkMode;
  const userMode = store.user?.professionalMode || 'SOLO_CAREER';

  const [showLogForm, setShowLogForm] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [gaps, setGaps] = useState<GapAnalysis[]>([]);
  const [interventions, setInterventions] = useState<StrategicIntervention[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState(false);
  const [activeAffirmationIndex, setActiveAffirmationIndex] = useState(0);
  const [integratingId, setIntegratingId] = useState<string | null>(null);
  const [showMantraPortal, setShowMantraPortal] = useState(false);
  const [showPersonaWorkshop, setShowPersonaWorkshop] = useState(false);
  const [identityTransmission, setIdentityTransmission] = useState<string | null>(null);
  const [isTransmitting, setIsTransmitting] = useState(false);

  // Debrief States
  const [visionaryMilestones, setVisionaryMilestones] = useState<string[]>([]);
  const [showBloom, setShowBloom] = useState(false);
  const [celebrationAcknowledged, setCelebrationAcknowledged] = useState(false);

  const activePersonaId = store.activePersonaId || 'architect';
  const allPersonas = [...PERSONA_DATA, ...store.customPersonas];
  const activePersona = allPersonas.find(p => p.id === activePersonaId) || allPersonas[0];

  const getDisplayColor = (type: 'text' | 'bg' | 'border' | 'button') => {
    let color = activePersona.color;
    if (isDarkMode) {
      if (color === '#121633' || color === '#1E293B') {
        if (type === 'text' || type === 'border') return '#94A3B8'; // Bright Slate for text
        if (type === 'bg' || type === 'button') return '#334155'; // Contrasting Slate block
      }
    }
    return color;
  };

  const isAfterSixPM = useMemo(() => new Date().getHours() >= 18, []);
  const areas = (Object.values(store.areas)).filter(area => area.visible);

  const allAffirmations = useMemo(() => {
    return Object.values(store.areas).flatMap(area =>
      area.items.flatMap(item => (item.affirmations || []).map(a => ({
        text: a,
        area: area.title,
        icon: area.icon,
        intention: item.result
      })))
    );
  }, [store.areas]);

  useEffect(() => {
    if (allAffirmations.length > 0) {
      const interval = setInterval(() => {
        setActiveAffirmationIndex(prev => (prev + 1) % allAffirmations.length);
      }, 8000);
      return () => clearInterval(interval);
    }
  }, [allAffirmations.length]);

  const careerArea = store.areas[CategoryId.CAREER];
  const careerEntities = useMemo(() => careerArea?.careerEntities || [], [careerArea]);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(() => {
    return careerEntities.find(e => e.isPriority)?.id || careerEntities[0]?.id || null;
  });

  // Re-sync active entity if entities change or name is updated
  const activeEntity = useMemo(() =>
    careerEntities.find(e => e.id === selectedEntityId) || careerEntities[0]
    , [careerEntities, selectedEntityId]);

  const latestCoherence = store.architectureLogs.length > 0
    ? store.architectureLogs[store.architectureLogs.length - 1].coherenceScore
    : 0;

  useEffect(() => {
    const runAudit = async () => {
      setIsAnalyzing(true);
      try {
        const [foundGaps, foundInterventions] = await Promise.all([
          getGapAnalysis(store),
          getStrategicGuidance(store)
        ]);
        setGaps(foundGaps);
        setInterventions(foundInterventions);
      } catch (err) {
        console.error("Audit failure", err);
      } finally {
        setIsAnalyzing(false);
      }
    };
    if (AI_ENABLED) runAudit();
  }, [store.areas]);

  const handleLogArchitecture = async (
    logData: any,
    completedDailyIds: string[],
    gratitudeContent?: string
  ) => {
    setIsCalculating(true);

    // FIX: Sync completions to the global state
    if (onBatchDailyCommit) {
      const areaIdsMap: string[] = [];
      const itemIdsMap: string[] = [];

      Object.values(store.areas).forEach(area => {
        area.items.forEach(item => {
          if (completedDailyIds.includes(item.id)) {
            areaIdsMap.push(area.id);
            itemIdsMap.push(item.id);
          }
        });
      });

      onBatchDailyCommit(areaIdsMap, itemIdsMap);
    }

    const sentiment = await analyzeSentiment(logData.brainDump, store);
    const logTemplate: any = { ...logData, id: '', coherenceScore: 0, sentimentScore: sentiment, userId: store.user?.id || '' };
    const coherence = await calculateMasterCoherence(store, logTemplate);
    onSaveLog({ ...logData, userId: store.user?.id || '', id: Date.now().toString(), sentimentScore: sentiment, coherenceScore: coherence }, gratitudeContent);

    // NEW: If coherence is high, increment the streak
    if (coherence >= 80) {
      store.handleIncrementStreak();
      setShowBloom(true);
      setTimeout(() => setShowBloom(false), 4000); // 4 second cinematic explosion
    }

    setIsCalculating(false);
    setShowLogForm(false);
  };

  const handleIntegrate = (it: StrategicIntervention) => {
    setIntegratingId(it.itemId);
    setInterventions(prev => prev.filter(item => item.itemId !== it.itemId));

    if (onIntegrateIntervention) {
      onIntegrateIntervention(it.areaId, it.itemId, it.intervention);
    }

    setTimeout(() => {
      setIntegratingId(null);
    }, 800);
  };

  const handleTransmitIdentity = async () => {
    setIsTransmitting(true);
    const trans = await getIdentityTransmission(store);
    setIdentityTransmission(trans);
    setIsTransmitting(false);
  };

  const isGuardian = activePersonaId === 'guardian';
  const chartData = areas.map(area => ({ subject: area.title, score: area.alignmentScore, fullMark: 100 }));
  const SAGE_COLORS = isDarkMode 
    ? ['#94A3B8', '#EB5E55', '#CBD5E1', '#64748B', '#E2E8F0'] 
    : ['#475569', '#EB5E55', '#1E293B', '#121633', '#94A3B8'];

  return (
    <div className={`transition-all duration-1000 relative ${showBloom ? 'animate-bloom-pulse' : ''} 
      ${isGuardian ? 'space-y-12 sm:space-y-16 lg:space-y-20 pb-40' : 'space-y-8 sm:space-y-12 lg:space-y-12'}`}>

      <VagalAmbientBackground state={store.architectureLogs.length > 0 ? store.architectureLogs[store.architectureLogs.length - 1].emotionalState.vagalState : 'ventral'} />


      {AI_ENABLED && <VoiceConsultant state={store} onSpeakingStateChange={setIsVoiceSpeaking} onMarkIntroSeen={onMarkIntroSeen} />}

      {showBloom && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 pointer-events-none animate-in fade-in duration-500 overflow-hidden">
          <style>{`
            @keyframes particle-explosion {
              0% { transform: translate(0, 0) rotate(0deg) scale(0); opacity: 1; }
              10% { opacity: 1; transform: translate(calc(var(--tx) * 0.1), calc(var(--ty) * 0.1)) rotate(calc(var(--rot) * 0.1)) scale(1.5); }
              100% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(0); opacity: 0; }
            }
          `}</style>
          
          {/* Particle System */}
          <div className="absolute inset-0 flex items-center justify-center">
            {[...Array(60)].map((_, i) => {
              const tx = (Math.random() - 0.5) * (window.innerWidth < 768 ? 400 : 800);
              const ty = (Math.random() - 0.5) * (window.innerWidth < 768 ? 600 : 800);
              const rot = Math.random() * 720;
              const size = Math.random() * 12 + 4;
              const colors = ['#EB5E55', '#D4AF37', '#94A3B8', '#1E293B', '#CBD5E1'];
              const color = colors[Math.floor(Math.random() * colors.length)];
              const isCircle = Math.random() > 0.5;
              return (
                <div 
                  key={i}
                  className="absolute opacity-0 shadow-lg"
                  style={{
                    backgroundColor: color,
                    width: `${size}px`,
                    height: `${size}px`,
                    borderRadius: isCircle ? '50%' : '4px',
                    animation: `particle-explosion ${Math.random() * 1.5 + 1.5}s cubic-bezier(0.1, 0.8, 0.3, 1) forwards`,
                    animationDelay: `${Math.random() * 0.1}s`,
                    '--tx': `${tx}px`,
                    '--ty': `${ty}px`,
                    '--rot': `${rot}deg`
                  } as any}
                />
              );
            })}
          </div>

          <div className="bg-white/90 dark:bg-stone-dark/95 backdrop-blur-xl px-8 sm:px-16 py-10 sm:py-12 rounded-[40px] sm:rounded-[64px] border border-accent-gold/40 shadow-[0_0_100px_rgba(212,175,55,0.3)] text-center relative z-10 animate-in zoom-in-50 duration-700">
            <div className="absolute -inset-4 bg-accent-gold/20 blur-3xl rounded-full -z-10 animate-pulse"></div>
            <p className="text-3xl sm:text-5xl lg:text-6xl font-header font-black text-transparent bg-clip-text bg-gradient-to-r from-accent-gold via-[#EB5E55] to-accent-gold uppercase tracking-tighter mb-4">Identity Integrated</p>
            <p className="text-[10px] sm:text-[12px] font-black uppercase tracking-[0.4em] text-text-sage/60 dark:text-stone-light/60">Master Coherence Alignment Verified</p>
          </div>
        </div>
      )}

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

      <style>{`
        @keyframes crystal-float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(10deg); }
        }
        @keyframes crystal-pulse {
          0%, 100% { opacity: 0.6; filter: blur(8px) contrast(1.1); }
          50% { opacity: 1; filter: blur(12px) contrast(1.5); }
        }
        @keyframes heat-throb {
          0%, 100% { box-shadow: 0 0 20px rgba(235, 94, 85, 0.4); border-color: rgba(235, 94, 85, 0.6); }
          50% { box-shadow: 0 0 40px rgba(235, 94, 85, 0.8); border-color: rgba(235, 94, 85, 1); }
        }
      `}</style>

      <header className={`flex flex-col md:flex-row items-center md:items-start justify-between gap-12 transition-all duration-700 ${isGuardian ? 'lg:px-12' : ''}`}>
        <div className="text-center md:text-left space-y-8 flex-1 w-full">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-6xl lg:text-8xl font-header font-black uppercase tracking-tighter leading-[0.85] transition-colors duration-700" style={{ color: getDisplayColor('text') }}>
              {activePersona.tagline.toUpperCase()}
            </h2>
            <div className="flex items-center justify-center md:justify-start space-x-6">
              <div className="w-16 h-[1.5px]" style={{ backgroundColor: getDisplayColor('border') }}></div>
              <div className="flex items-center gap-4">
                <p className="text-[11px] font-black uppercase tracking-[0.5em]" style={{ color: getDisplayColor('text') }}>{activePersona.name} Active</p>
                
                {/* COHERENCE CRYSTAL SYSTEM */}
                {store.alignmentStreak > 0 && (
                  <div className="flex items-center gap-3 bg-primary-sage/30 dark:bg-black/20 pl-4 pr-6 py-2 rounded-full border border-secondary-sage/30 group/crystal cursor-help relative overflow-hidden" title={`${store.alignmentStreak} Day Consistency Milestone`}>
                    <div className="relative flex items-center justify-center w-8 h-8">
                       {store.alignmentStreak >= 7 ? (
                         <>
                           <div className="absolute inset-0 bg-accent-gold/40 rounded-full blur-xl animate-pulse"></div>
                           <div className="relative z-10 w-6 h-6 rotate-45 border-4 border-accent-gold bg-gradient-to-br from-white to-accent-gold shadow-lg animate-[crystal-float_4s_ease-in-out_infinite]"></div>
                         </>
                       ) : store.alignmentStreak >= 3 ? (
                         <>
                           <div className="absolute inset-0 bg-accent-coral/20 rounded-full blur-md"></div>
                           <div className="relative z-10 w-5 h-5 rounded-lg bg-brand-coral border-2 border-white/20 animate-[heat-throb_2s_ease-in-out_infinite]"></div>
                         </>
                       ) : (
                         <div className="w-4 h-4 rounded-sm rotate-12 bg-slate-400 border border-slate-500 shadow-sm opacity-60"></div>
                       )}
                    </div>
                    <div className="flex flex-col">
                       <span className="text-[8px] font-black text-text-sage/40 dark:text-stone-light/30 uppercase tracking-widest leading-none">Milestone</span>
                       <span className={`text-[10px] font-black uppercase tracking-widest leading-normal ${store.alignmentStreak >= 7 ? 'text-accent-gold animate-pulse' : store.alignmentStreak >= 3 ? 'text-accent-coral' : 'text-slate-500'}`}>
                         {store.alignmentStreak >= 7 ? 'Coherence Crystal' : store.alignmentStreak >= 3 ? 'Coral Ember' : 'Slate Stone'}
                       </span>
                    </div>
                    <div className="absolute top-0 right-0 h-full w-1 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white/50 dark:bg-stone-dark/40 border-l-4 p-6 sm:p-8 rounded-r-3xl shadow-sm" style={{ borderColor: getDisplayColor('border') }}>
            <p className="text-lg sm:text-2xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light">
              "{activePersona.daily_prompt}"
            </p>
          </div>
        </div>

        <div className="shrink-0 w-full sm:w-auto flex flex-col gap-4">
          <button
            onClick={() => setShowLogForm(!showLogForm)}
            className="w-full sm:w-auto text-white px-8 sm:px-16 py-6 sm:py-8 rounded-full shadow-xl transition-all font-black text-[11px] sm:text-[13px] uppercase tracking-[0.4em] hover:scale-105 active:scale-95 flex items-center justify-center gap-4 border border-white/5"
            style={{ backgroundColor: getDisplayColor('button') }}
          >
            <span className="opacity-40 text-xl">{showLogForm ? '✕' : '+'}</span>
            <span>{showLogForm ? 'CLOSE PORTAL' : 'QUICK LOG'}</span>
          </button>
          <button
            onClick={() => onNavigate('life-audit')}
            className="w-full sm:w-auto bg-white dark:bg-stone-dark text-text-sage dark:text-stone-light px-8 sm:px-16 py-6 sm:py-8 rounded-full border-2 border-secondary-sage/40 shadow-sm transition-all font-black text-[11px] sm:text-[13px] uppercase tracking-[0.4em] hover:border-accent-sage flex items-center justify-center gap-4 group/audit"
          >
            <div className="p-2.5 rounded-2xl bg-primary-sage/60 dark:bg-white/5 border border-secondary-sage/10 text-text-sage/40 group-hover/audit:text-accent-sage group-hover/audit:rotate-45 transition-all">
                <MinimalIcon icon="rocket" size={18} color="inherit" />
            </div>
            <span>LIFE AUDIT</span>
          </button>
        </div>
      </header>

      {/* STRATEGIC INTERVENTIONS HUD */}
      {interventions.length > 0 && (
        <section className={`space-y-12 ${isGuardian ? 'lg:px-12' : ''}`}>
          <div className="px-4 flex items-center space-x-6">
            <div className="w-12 h-[1px] bg-accent-coral/30"></div>
            <h3 className="text-xs font-header font-black text-accent-coral/60 uppercase tracking-[0.8em]">Strategic Interventions</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {interventions.map((it) => (
              <div key={it.itemId} className="bg-white dark:bg-stone-dark p-8 sm:p-10 rounded-[32px] border border-accent-coral/20 shadow-xl relative overflow-hidden group">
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

      {showLogForm && (
        <div className="animate-in slide-in-from-top-4 duration-500 w-full">
          <ArchitectureLogForm state={store} onSave={handleLogArchitecture} isSaving={isCalculating} />
        </div>
      )}

      <div className={isGuardian ? 'lg:px-12' : ''}>
        <CoherenceDisplay score={latestCoherence} lastAffirmation={store.areas[CategoryId.IMMEDIATE]?.affirmations?.[0]} user={store.user} onNavigate={onNavigate} />
      </div>

      {/* IDENTITY TRANSMISSION HUB (needs AI) */}
      {AI_ENABLED && <div className={isGuardian ? 'lg:px-12' : ''}>
        <section className="bg-gradient-to-br from-stone-dark via-[#1E293B] to-stone-dark rounded-[48px] p-10 sm:p-16 border border-accent-gold/20 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 blueprint-grid opacity-5 pointer-events-none"></div>
            <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:rotate-45 transition-transform duration-1000">
                <MinimalIcon icon="futureself" size={120} color="text-accent-gold" />
            </div>

            <div className="relative z-10 space-y-12">
               <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2">
                     <div className="flex items-center gap-4">
                        <h3 className="text-xs font-header font-black text-accent-gold/80 uppercase tracking-[0.8em]">Identity Transmission</h3>
                        <InfoTooltip content="High-frequency AI-generated mantras designed to anchor your subconscious focus. Recalibrate daily to manifest your target identity." />
                     </div>
                     <p className="text-[10px] font-black text-stone-light/40 uppercase tracking-[0.4em]">High-Frequency Mindset Anchoring</p>
                  </div>
                  <button 
                    onClick={handleTransmitIdentity}
                    disabled={isTransmitting}
                    className={`px-10 py-5 rounded-full border border-accent-gold/40 text-accent-gold text-[10px] font-black uppercase tracking-[0.3em] hover:bg-accent-gold hover:text-white transition-all active:scale-95 flex items-center gap-4 ${isTransmitting ? 'opacity-40 animate-pulse' : ''}`}
                  >
                    {isTransmitting ? 'RE-CENTERING...' : 'MANIFEST NEW IDENTITY'}
                  </button>
               </header>

               <div className="min-h-[120px] flex items-center justify-center text-center px-4">
                  {identityTransmission ? (
                    <p className="text-2xl sm:text-4xl lg:text-5xl font-header font-black text-transparent bg-clip-text bg-gradient-to-r from-stone-light via-white to-accent-gold uppercase tracking-tighter leading-tight animate-in zoom-in-95 duration-1000">
                      "{identityTransmission}"
                    </p>
                  ) : (
                    <p className="text-lg sm:text-xl font-accent italic text-stone-light/20 uppercase tracking-[0.2em]">Ready for Transmission Protocol...</p>
                  )}
               </div>

               <footer className="flex justify-center sm:justify-start">
                  <div className="flex items-center gap-3 bg-white/5 py-3 px-6 rounded-full border border-white/10">
                     <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activePersona.color }}></div>
                     <span className="text-[8px] font-black text-stone-light/40 uppercase tracking-widest">{activePersona.name} Perspective Active</span>
                  </div>
               </footer>
            </div>
        </section>
      </div>}

      {/* SOMATIC HUD - Nervous System Intelligence */}
      <div className={isGuardian ? 'lg:px-12' : ''}>
        <SomaticHUD vagalState={store.architectureLogs.length > 0 ? store.architectureLogs[store.architectureLogs.length - 1].emotionalState.vagalState : 'ventral'} />
      </div>

      {/* EMPIRE PORTFOLIO - Matched logic for instant sync */}
      {careerEntities.length > 0 && (
        <section className={`space-y-12 ${isGuardian ? 'lg:px-12' : ''}`}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-secondary-sage/20 pb-8 px-2">
            <div className="flex items-center space-x-6">
              <div className="flex flex-col">
                <h3 className="text-[10px] font-header font-black text-text-sage/30 uppercase tracking-[0.6em]">Empire Hub</h3>
                <div className="flex gap-4 mt-1">
                  <span className="text-[8px] font-black text-accent-sage uppercase tracking-wider">{careerEntities.filter(e => e.status === 'Active').length} Active</span>
                  <span className="text-[8px] font-black text-text-sage/20 uppercase tracking-wider">{careerEntities.filter(e => e.status === 'Building').length} In Construction</span>
                </div>
              </div>
              <div className="h-10 w-[1.5px] bg-secondary-sage/30 hidden sm:block"></div>
              <p className="text-[11px] font-black text-accent-sage uppercase tracking-widest hidden sm:block">{activeEntity?.name}</p>
            </div>
            <div className="flex items-center gap-2 bg-white/50 dark:bg-stone-dark/50 p-1.5 rounded-full border border-secondary-sage/30 overflow-x-auto no-scrollbar max-w-full">
              {careerEntities.map(e => (
                <button key={e.id} onClick={() => setSelectedEntityId(e.id)} className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedEntityId === e.id ? 'bg-accent-sage text-white shadow-lg' : 'text-text-sage/40 hover:text-text-sage'}`}>
                  {e.name}
                </button>
              ))}
            </div>
          </div>

          {activeEntity && (
            <div className={`bg-white dark:bg-stone-dark p-8 sm:p-12 rounded-[32px] border border-secondary-sage/20 shadow-xl overflow-hidden relative group transition-all duration-700`} style={{ borderColor: `${activePersona.color}20` }}>
              <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16 relative z-10">
                <div className="space-y-10 max-w-md text-center lg:text-left w-full">
                  <div className="space-y-6">
                    <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                      <div className="bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 px-6 py-2 rounded-full inline-block">
                        <span className="text-[9px] font-black uppercase tracking-[0.4em] text-text-sage/30">{activeEntity.type} Entity</span>
                      </div>
                      <div className={`px-6 py-2 rounded-full border inline-block ${activeEntity.status === 'Active' ? 'bg-accent-sage/10 border-accent-sage/20 text-accent-sage' : 'bg-accent-gold/10 border-accent-gold/20 text-accent-gold'}`}>
                        <span className="text-[9px] font-black uppercase tracking-[0.4em]">{activeEntity.status || 'Active'}</span>
                      </div>
                      {activeEntity.isPrimaryStream && (
                        <div className="bg-accent-gold dark:bg-accent-gold/20 border border-accent-gold/20 px-6 py-2 rounded-full inline-block">
                          <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white">Primary Stream</span>
                        </div>
                      )}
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
                    <div key={goal.id} className="p-8 rounded-[40px] bg-primary-sage/40 dark:bg-black/20 border border-secondary-sage/30 shadow-sm transition-all hover:scale-[1.02]">
                      <div className="flex justify-between items-start mb-6">
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-text-sage/40 dark:text-stone-light/30">{goal.label}</p>
                        {goal.isHighImpact && <span className="text-accent-coral text-xs">★</span>}
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-baseline gap-2 text-text-sage dark:text-stone-light">
                          <span className="text-3xl font-black">{goal.value}</span>
                          <span className="text-[10px] opacity-30 uppercase tracking-widest">/ {goal.target} {goal.unit}</span>
                        </div>
                        <div className="h-1.5 w-full bg-secondary-sage/20 rounded-full overflow-hidden">
                          <div className="h-full transition-all duration-1000" style={{ width: `${Math.min((goal.value / (goal.target || 1)) * 100, 100)}%`, backgroundColor: getDisplayColor('bg') }} />
                        </div>
                        <div className="flex justify-between text-[7px] font-bold text-text-sage/20 uppercase tracking-widest pt-2">
                          <span>Type: {goal.type}</span>
                          <span>Sync: {new Date(goal.lastUpdated).toLocaleDateString()}</span>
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
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 ${isGuardian ? 'lg:px-12' : ''}`}>
        <div className={`bg-white dark:bg-stone-dark p-6 sm:p-10 rounded-[32px] border border-secondary-sage/30 shadow-sm transition-all duration-700`} style={{ borderColor: getDisplayColor('border') }}>
          <h3 className="text-[10px] font-header font-black text-text-sage/20 uppercase tracking-[0.8em] mb-12">Trajectory Dist.</h3>
          <div className="h-[300px] sm:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: -10, right: 10 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="subject" type="category" width={80} tick={{ fill: isDarkMode ? '#E5E7E5' : '#3A413A', fontSize: 7, fontWeight: 900 }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: isDarkMode ? '#2A2C2A' : '#F8F9F8' }} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={12}>
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={SAGE_COLORS[index % SAGE_COLORS.length]} fillOpacity={0.8} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={`bg-white dark:bg-stone-dark p-6 sm:p-10 rounded-[32px] border border-secondary-sage/30 shadow-sm transition-all duration-700`} style={{ borderColor: getDisplayColor('border') }}>
          <h3 className="text-[10px] font-header font-black text-text-sage/20 uppercase tracking-[0.8em] mb-12">Alignment Web</h3>
          <div className="h-[300px] sm:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                <PolarGrid stroke={isDarkMode ? "#333" : "#eee"} />
                <PolarAngleAxis dataKey="subject" tick={(props) => <text {...props} dy={4} fill={isDarkMode ? '#E5E7E5' : '#3A413A'} fontSize={6} fontWeight={900} textAnchor="middle" className="uppercase tracking-widest">{props.payload.value}</text>} />
                <Radar name="Alignment" dataKey="score" stroke={getDisplayColor('border')} fill={getDisplayColor('bg')} fillOpacity={0.1} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
