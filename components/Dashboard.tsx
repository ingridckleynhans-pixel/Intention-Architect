
// @ts-nocheck
import React, { useState, useMemo, useEffect } from 'react';
import { AppState, IntentionArea, CategoryId, ArchitectureLog, CareerEntity, MetricGauge, GapAnalysis, StrategicIntervention, MetricType } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { analyzeSentiment, calculateMasterCoherence } from '../services/coherenceEngine';
import { getGapAnalysis, getStrategicGuidance } from '../services/geminiService';
import MinimalIcon from './MinimalIcon';
import CoherenceDisplay from './CoherenceDisplay';
import ArchitectureLogForm from './ArchitectureLog';
import { PERSONA_DATA } from '../constants';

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
}

const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate, onToggleDarkMode, isDarkMode, onSaveLog, onBatchDailyCommit, onIntegrateIntervention, onIncrementStreak }) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [gaps, setGaps] = useState<GapAnalysis[]>([]);
  const [interventions, setInterventions] = useState<StrategicIntervention[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Debrief States
  const [debriefResponse, setDebriefResponse] = useState<boolean | null>(null);
  const [visionaryMilestones, setVisionaryMilestones] = useState<string[]>([]);
  const [showBloom, setShowBloom] = useState(false);
  const [celebrationAcknowledged, setCelebrationAcknowledged] = useState(false);

  const activePersonaId = state.activePersonaId || 'architect';
  const activePersona = PERSONA_DATA.find(p => p.id === activePersonaId) || PERSONA_DATA[0];

  const isAfterSixPM = useMemo(() => {
    return new Date().getHours() >= 18;
  }, []);

  const areas = (Object.values(state.areas) as IntentionArea[]).filter(area => area.visible);
  const today = new Date().toISOString().split('T')[0];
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
    if (onBatchDailyCommit) {
      const allItems = areas.flatMap(a => a.items.map(i => ({ ...i, areaId: a.id })));
      const areaIdsToUpdate: string[] = [];
      const itemIdsToUpdate: string[] = [];
      allItems.filter(i => i.goalDate === 'Daily').forEach(item => {
        const currentlyDone = item.dailyCompletions?.includes(today) || false;
        const nowDone = completedDailyIds.includes(item.id);
        if (currentlyDone !== nowDone) {
          areaIdsToUpdate.push(item.areaId);
          itemIdsToUpdate.push(item.id);
        }
      });
      if (itemIdsToUpdate.length > 0) onBatchDailyCommit(areaIdsToUpdate, itemIdsToUpdate);
    }
    const sentiment = await analyzeSentiment(logData.brainDump, state);
    const logTemplate: ArchitectureLog = { 
      ...logData, 
      id: '', 
      coherenceScore: 0, 
      sentimentScore: sentiment, 
      userId: state.user?.id || '' 
    };
    const coherence = await calculateMasterCoherence(state, logTemplate);
    onSaveLog(
      { ...logData, userId: state.user?.id || '', id: Date.now().toString(), sentimentScore: sentiment, coherenceScore: coherence },
      gratitudeContent
    );
    setIsCalculating(false);
    setShowLogForm(false);
  };

  const toggleVisionaryMilestone = (m: string) => {
    setVisionaryMilestones(prev => {
      const isCurrentlySelected = prev.includes(m);
      const next = isCurrentlySelected ? prev.filter(x => x !== m) : [...prev, m];
      
      if (next.length === 3 && !celebrationAcknowledged) {
        setShowBloom(true);
        onIncrementStreak?.();
        setCelebrationAcknowledged(true);
        setTimeout(() => setShowBloom(false), 3000);
      } else if (next.length < 3) {
        setCelebrationAcknowledged(false);
      }
      
      return next;
    });
  };

  const isCoherentCelebration = activePersonaId === 'visionary' && visionaryMilestones.length === 3;

  const chartData = areas.map(area => ({ subject: area.title, score: area.alignmentScore, fullMark: 100 }));
  const SAGE_COLORS = ['#889689', '#A2B1A3', '#BCCABF', '#717D72', '#5A635B'];

  return (
    <div className={`space-y-12 sm:space-y-16 lg:space-y-24 animate-in fade-in duration-700 relative ${showBloom ? 'animate-bloom-pulse' : ''}`}>
      
      {/* SUCCESS OVERLAY */}
      {showBloom && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center pointer-events-none animate-in fade-in duration-500">
           <div className="bg-white/80 dark:bg-black/80 backdrop-blur-md px-12 py-8 rounded-[40px] border-2 border-accent-gold shadow-[0_0_100px_rgba(212,175,55,0.4)] text-center">
              <p className="text-xl sm:text-3xl font-header font-black text-accent-gold uppercase tracking-tighter">Identity Integrated</p>
              <p className="text-[10px] sm:text-xs font-bold text-text-sage/60 dark:text-stone-light/60 uppercase tracking-[0.3em] mt-2">
                Today, you didn't just move toward your Future Self—you lived as them.
              </p>
           </div>
        </div>
      )}

      {/* DYNAMIC PERSONA HEADER */}
      <header className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10">
        <div className="text-center md:text-left space-y-4 sm:space-y-6 flex-1">
          <div className="space-y-2">
            <h2 className="text-4xl sm:text-6xl lg:text-8xl font-header font-black uppercase tracking-tighter leading-[0.85]" style={{ color: activePersona.color }}>
              {activePersona.tagline.toUpperCase()}
            </h2>
            <div className="flex items-center justify-center md:justify-start space-x-6">
              <div className="w-10 sm:w-16 h-[1.5px]" style={{ backgroundColor: `${activePersona.color}40` }}></div>
              <p className="text-[9px] sm:text-[11px] font-black uppercase tracking-[0.5em]" style={{ color: `${activePersona.color}90` }}>{activePersona.name} Active</p>
            </div>
          </div>
          
          <div className="bg-white/50 dark:bg-stone-dark/40 border-l-4 p-8 rounded-r-3xl shadow-sm" style={{ borderColor: activePersona.color }}>
            <p className="text-lg sm:text-2xl font-accent italic leading-relaxed text-text-sage dark:text-stone-light">
              "{activePersona.daily_prompt}"
            </p>
          </div>
        </div>
        
        <div className="w-full md:w-auto shrink-0">
          <button 
            onClick={() => setShowLogForm(!showLogForm)} 
            className="w-full sm:w-auto text-white px-10 sm:px-16 py-6 sm:py-8 rounded-full shadow-xl transition-all font-black text-[11px] sm:text-[13px] uppercase tracking-[0.4em] hover:scale-105 active:scale-95 flex items-center justify-center space-x-5"
            style={{ backgroundColor: activePersona.color }}
          >
             <span className="opacity-40">{showLogForm ? 'X' : '+'}</span>
             <span>{showLogForm ? 'CLOSE AUDIT' : 'NEW AUDIT'}</span>
          </button>
        </div>
      </header>

      {/* REFINED DAILY DEBRIEF (Visible after 6:00 PM) */}
      {isAfterSixPM && (
        <section className="animate-in slide-in-from-bottom-4 duration-1000">
           <div className={`bg-white dark:bg-stone-dark p-8 sm:p-14 rounded-[56px] border shadow-2xl relative overflow-hidden group transition-all duration-1000 ${isCoherentCelebration ? 'ring-4 ring-accent-gold/20' : ''}`} style={{ borderColor: `${activePersona.color}30` }}>
              <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
              
              {/* STREAK COUNTER */}
              {activePersonaId === 'visionary' && (
                <div className="absolute top-8 right-12 flex items-center gap-2 px-4 py-1.5 bg-accent-gold/10 rounded-full border border-accent-gold/20 animate-in fade-in duration-700">
                   <div className="w-1.5 h-1.5 bg-accent-gold rounded-full animate-pulse"></div>
                   <span className="text-[9px] font-black uppercase tracking-widest text-accent-gold">Alignment Streak: {state.alignmentStreak}</span>
                </div>
              )}

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                 <div className="space-y-6 flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-4">
                       <div className={`p-3 rounded-2xl bg-primary-sage dark:bg-white/5 transition-transform duration-700 ${isCoherentCelebration ? 'scale-110' : ''}`} style={{ color: activePersona.color }}>
                          <MinimalIcon icon="gratitude" size={24} color="inherit" />
                       </div>
                       <h3 className="text-xs font-header font-black uppercase tracking-[0.5em] text-text-sage/40 dark:text-stone-light/40">Daily Refined Debrief</h3>
                    </div>

                    <div className="space-y-3">
                       <h4 className="text-xl sm:text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase leading-tight">
                          {activePersonaId === 'architect' && "Did you lay your cornerstone today?"}
                          {activePersonaId === 'visionary' && "Did today’s actions manifest your Future Self through your three milestones?"}
                          {activePersonaId === 'guardian' && "Did you protect your energy and intention today?"}
                       </h4>
                       {isCoherentCelebration && (
                         <div className="bg-accent-gold/10 border-l-4 border-accent-gold p-6 rounded-r-2xl mt-6 animate-in slide-in-from-left-4">
                           <p className="text-sm sm:text-base font-accent italic text-accent-gold font-bold">
                             Architectural Coherence. Today, your actions successfully unified the Immediate, the Emergent, and the Legacy horizons.
                           </p>
                         </div>
                       )}
                    </div>

                    {activePersonaId === 'visionary' && (
                       <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-4">
                          {[
                             { id: 'immediate', label: 'Immediate Horizon' },
                             { id: 'emergent', label: 'Emergent Identity' },
                             { id: 'legacy', label: 'Legacy Foundation' }
                          ].map(m => {
                             const isSelected = visionaryMilestones.includes(m.id);
                             return (
                                <button
                                   key={m.id}
                                   onClick={() => toggleVisionaryMilestone(m.id)}
                                   className={`px-6 py-3 rounded-full border-2 text-[9px] font-black uppercase tracking-widest transition-all ${
                                      isSelected 
                                      ? 'bg-accent-gold border-accent-gold text-white shadow-lg scale-105' 
                                      : 'border-accent-gold/40 text-accent-gold hover:bg-accent-gold/5'
                                   }`}
                                >
                                   {m.label}
                                </button>
                             );
                          })}
                       </div>
                    )}

                    {(activePersonaId === 'architect' || activePersonaId === 'guardian') && (
                       <div className="flex items-center justify-center md:justify-start gap-6 pt-4">
                          <button 
                            onClick={() => setDebriefResponse(true)}
                            className={`px-12 py-4 rounded-full border-2 text-[10px] font-black uppercase tracking-[0.3em] transition-all ${debriefResponse === true ? 'bg-text-sage text-white border-text-sage' : 'border-secondary-sage text-text-sage/40 hover:border-text-sage'}`}
                            style={debriefResponse === true ? { backgroundColor: activePersona.color, borderColor: activePersona.color } : {}}
                          >
                             Protocol Confirmed
                          </button>
                          <button 
                            onClick={() => setDebriefResponse(false)}
                            className={`px-12 py-4 rounded-full border-2 text-[10px] font-black uppercase tracking-[0.3em] transition-all ${debriefResponse === false ? 'bg-accent-coral text-white border-accent-coral' : 'border-secondary-sage text-text-sage/40 hover:border-accent-coral'}`}
                          >
                             Adjustment Required
                          </button>
                       </div>
                    )}
                 </div>
                 
                 <div className="hidden lg:block shrink-0">
                    <div className={`w-40 h-40 rounded-full border-2 flex items-center justify-center relative transition-all duration-1000 ${isCoherentCelebration ? 'border-accent-gold bg-accent-gold/5 shadow-[0_0_80px_rgba(212,175,55,0.4)]' : ''}`} style={{ borderColor: `${activePersona.color}20` }}>
                       <div className={`absolute inset-0 rounded-full animate-ping ${isCoherentCelebration ? 'opacity-30 scale-150 duration-1000' : 'opacity-5'}`} style={{ backgroundColor: activePersona.color }}></div>
                       <div className={isCoherentCelebration ? 'animate-gold-glow p-2 rounded-full ring-4 ring-accent-gold/20' : ''}>
                         <MinimalIcon 
                            icon="star" 
                            size={64} 
                            style={{ color: activePersona.color, filter: isCoherentCelebration ? 'drop-shadow(0 0 15px rgba(212,175,55,0.8))' : 'none' }} 
                            className={isCoherentCelebration ? 'scale-125 transition-transform duration-700' : ''} 
                         />
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </section>
      )}

      {showLogForm && (
        <div className="animate-in slide-in-from-top-4 duration-500">
          <ArchitectureLogForm state={state} onSave={handleLogArchitecture} isSaving={isCalculating} />
        </div>
      )}

      {/* COHERENCE HUB */}
      <CoherenceDisplay 
        score={latestCoherence} 
        lastAffirmation={state.areas[CategoryId.IMMEDIATE]?.affirmations.split('\n')[0]} 
        user={state.user} 
        onNavigate={onNavigate} 
      />

      {/* EMPIRE PORTFOLIO */}
      {careerEntities.length > 0 && (
        <section className="space-y-10">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-secondary-sage/20 pb-8">
              <div className="flex items-center space-x-6">
                 <div className="flex items-center gap-2">
                    <h3 className="text-[10px] font-header font-black text-text-sage/30 uppercase tracking-[0.6em]">Empire Hub</h3>
                    <MinimalIcon icon="info" size={10} color="text-accent-sage/30" title="The commercial and career architecture of your manifestations." />
                 </div>
                 <div className="h-6 w-[1.5px] bg-secondary-sage/30"></div>
                 <p className="text-[11px] font-black text-accent-sage uppercase tracking-widest">{activeEntity?.name}</p>
              </div>
              <div className="flex items-center space-x-2 bg-white/50 dark:bg-stone-dark/50 p-1.5 rounded-full border border-secondary-sage/30 overflow-x-auto scrollbar-hide max-w-full">
                 {careerEntities.map(e => (
                   <button key={e.id} onClick={() => setSelectedEntityId(e.id)} className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${selectedEntityId === e.id ? 'bg-accent-sage text-white shadow-lg' : 'text-text-sage/40 hover:text-text-sage'}`}>
                      {e.name}
                   </button>
                 ))}
              </div>
           </div>
           
           {activeEntity && (
             <div className="bg-white dark:bg-stone-dark p-8 sm:p-16 lg:p-24 rounded-[48px] sm:rounded-[64px] border border-secondary-sage/20 shadow-xl overflow-hidden relative group">
                <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 sm:gap-16 relative z-10">
                   <div className="space-y-10 max-w-md text-center lg:text-left">
                      <div className="space-y-6">
                        <div className="bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 px-6 py-2 rounded-full inline-block">
                           <span className="text-[9px] font-black uppercase tracking-[0.4em] text-text-sage/30">{activeEntity.type}</span>
                        </div>
                        <h3 className="text-4xl sm:text-6xl lg:text-7xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.9]">{activeEntity.name}</h3>
                      </div>
                      <button onClick={() => onNavigate(CategoryId.CAREER)} className="flex items-center justify-center lg:justify-start space-x-6 text-[11px] font-black text-accent-sage hover:text-text-sage transition-all uppercase tracking-[0.5em] group/link">
                        <span>Enter Strategic HUD</span>
                        <span className="transform group-hover/link:translate-x-2 transition-transform">→</span>
                      </button>
                   </div>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 flex-1 min-w-0">
                      {activeEntity.metrics.growthGoals.slice(0, 4).map(goal => {
                        const progress = goal.target > 0 ? (goal.value / goal.target) * 100 : 0;
                        return (
                          <div key={goal.id} className="p-8 rounded-[40px] bg-primary-sage/40 dark:bg-white/5 border border-secondary-sage/30 shadow-sm transition-all hover:scale-[1.02]">
                             <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center gap-2">
                                  <p className="text-[9px] font-black uppercase tracking-[0.3em] text-text-sage/40 dark:text-stone-light/30">{goal.label}</p>
                                  <MinimalIcon icon="info" size={8} color="text-accent-sage/20" title={`Goal Target: ${goal.target} ${goal.unit}.`} />
                                </div>
                                {goal.isHighImpact && <span className="text-accent-coral text-xs" title="High leverage priority goal.">★</span>}
                             </div>
                             <div className="space-y-4">
                                <span className="text-2xl font-black text-text-sage dark:text-stone-light">{goal.value}<span className="text-[10px] opacity-30 ml-2 uppercase tracking-widest">{goal.unit}</span></span>
                                <div className="h-1.5 w-full bg-secondary-sage/20 rounded-full overflow-hidden">
                                   <div className="h-full bg-accent-sage transition-all duration-1000" style={{ width: `${Math.min(progress, 100)}%` }} />
                                </div>
                             </div>
                          </div>
                        );
                      })}
                   </div>
                </div>
             </div>
           )}
        </section>
      )}

      {/* ANALYTICS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
        <div className="bg-white dark:bg-stone-dark p-8 sm:p-14 rounded-[48px] border border-secondary-sage/30 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 mb-12">
            <h3 className="text-[10px] font-header font-black text-text-sage/20 uppercase tracking-[0.8em]">Trajectory Dist.</h3>
            <MinimalIcon icon="info" size={10} color="text-accent-sage/20" title="Alignment weights across active dimensions." />
          </div>
          <div className="h-[300px] sm:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: -20, right: 20 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="subject" type="category" width={100} tick={{ fill: isDarkMode ? '#E5E7E5' : '#3A413A', fontSize: 8, fontWeight: 900 }} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '20px', border: 'none', backgroundColor: isDarkMode ? '#2A2C2A' : '#F8F9F8', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={16}>
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={SAGE_COLORS[index % SAGE_COLORS.length]} fillOpacity={0.8} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white dark:bg-stone-dark p-8 sm:p-14 rounded-[48px] border border-secondary-sage/30 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 mb-12">
            <h3 className="text-[10px] font-header font-black text-text-sage/20 uppercase tracking-[0.8em]">Alignment Web</h3>
            <MinimalIcon icon="info" size={10} color="text-accent-sage/20" title="Holistic visualization of dimensional maturity." />
          </div>
          <div className="h-[300px] sm:h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                <PolarGrid stroke={isDarkMode ? "#333" : "#eee"} />
                <PolarAngleAxis dataKey="subject" tick={(props) => <text {...props} dy={4} fill={isDarkMode ? '#E5E7E5' : '#3A413A'} fontSize={7} fontWeight={900} textAnchor="middle" className="uppercase tracking-widest">{props.payload.value}</text>} />
                <Radar name="Alignment" dataKey="score" stroke="#889689" fill="#889689" fillOpacity={0.1} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
