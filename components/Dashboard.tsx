
// @ts-nocheck
import React, { useState, useMemo, useEffect } from 'react';
import { AppState, IntentionArea, CategoryId, ArchitectureLog, CareerEntity, MetricGauge, GapAnalysis, StrategicIntervention, MetricType } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { analyzeSentiment, calculateMasterCoherence } from '../services/coherenceEngine';
import { getGapAnalysis, getStrategicGuidance } from '../services/geminiService';
import MinimalIcon from './MinimalIcon';
import CoherenceDisplay from './CoherenceDisplay';
import ArchitectureLogForm from './ArchitectureLog';

interface DashboardProps {
  state: AppState;
  onNavigate: (id: string) => void;
  onToggleDarkMode: () => void;
  isDarkMode: boolean;
  onSaveLog: (log: ArchitectureLog, gratitudeContent?: string) => void;
  onToggleDailyCommit?: (areaId: string, itemId: string) => void;
  onBatchDailyCommit?: (areaIds: string[], itemIds: string[]) => void;
  onIntegrateIntervention?: (areaId: string, itemId: string, text: string) => void;
}

const GrowthCard: React.FC<{ gauge: MetricGauge }> = ({ gauge }) => {
  const lastUpdatedDate = new Date(gauge.lastUpdated);
  const diffDays = Math.floor((Date.now() - lastUpdatedDate.getTime()) / (1000 * 60 * 60 * 24));
  const isStagnant = diffDays >= 7;

  const calculateLogic = (g: MetricGauge) => {
    if (g.type === 'fixed') {
      const progress = g.target > 0 ? (g.value / g.target) * 100 : 0;
      return { progress, distance: `${g.value}/${g.target} ${g.unit}` };
    } else {
      const baseline = g.baseline || 0;
      const targetPercent = g.target || 0;
      const goalValue = baseline * (1 + targetPercent / 100);
      const denominator = goalValue - baseline;
      const progress = denominator !== 0 ? ((g.value - baseline) / denominator) * 100 : 0;
      return { 
        progress, 
        distance: `You are ${Math.round(progress)}% of the way to your ${targetPercent}% target` 
      };
    }
  };

  const { progress, distance } = calculateLogic(gauge);

  return (
    <div className={`p-8 rounded-[40px] border transition-all ${gauge.isHighImpact ? 'ring-2 ring-accent-coral/20 border-accent-coral/40' : 'bg-primary-sage/40 dark:bg-white/5 border-secondary-sage/30 shadow-sm'}`}>
      <div className="flex justify-between items-start mb-6">
         <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isStagnant ? 'text-accent-coral' : 'text-text-sage/40 dark:text-stone-light/30'}`}>
           {gauge.label} {isStagnant && '(STAGNANT)'}
         </p>
         {gauge.isHighImpact && <span className="text-[10px] text-accent-coral">★</span>}
      </div>
      
      <div className="space-y-4">
         <div className="flex items-end justify-between px-1">
            <span className={`text-2xl font-black ${isStagnant ? 'text-accent-coral' : 'text-text-sage dark:text-stone-light'}`}>
              {gauge.value}<span className="text-[10px] font-bold opacity-40 ml-1">{gauge.unit}</span>
            </span>
         </div>
         
         <div className="h-2 w-full bg-secondary-sage/20 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`h-full bg-accent-sage transition-all duration-1000 ${progress >= 100 ? 'bg-emerald-500' : ''}`} 
              style={{ width: `${Math.min(progress, 100)}%` }} 
            />
         </div>
         
         <p className={`text-[9px] font-bold uppercase tracking-widest leading-relaxed ${isStagnant ? 'text-accent-coral/60' : 'text-text-sage/30 dark:text-stone-light/20'}`}>
           {distance}
         </p>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate, onToggleDarkMode, isDarkMode, onSaveLog, onBatchDailyCommit, onIntegrateIntervention }) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [gaps, setGaps] = useState<GapAnalysis[]>([]);
  const [interventions, setInterventions] = useState<StrategicIntervention[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cycleIndex, setCycleIndex] = useState(0);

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

  const topGrowthCards = useMemo(() => {
    const allGoals = careerEntities.flatMap(e => e.metrics.growthGoals);
    const highImpact = allGoals.filter(m => m.isHighImpact);
    const regular = allGoals.filter(m => !m.isHighImpact);
    return [...highImpact, ...regular].slice(0, 3);
  }, [careerEntities]);

  useEffect(() => {
    if (topGrowthCards.length <= 1) return;
    const interval = setInterval(() => {
      setCycleIndex(prev => (prev + 1) % topGrowthCards.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [topGrowthCards.length]);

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
  }, [state.areas, state.futureSelfVision]);

  const handleClearIntervention = (itemId: string) => {
    setInterventions(prev => prev.filter(i => i.itemId !== itemId));
  };

  const handleClearGap = (gapIdx: number) => {
    setGaps(prev => prev.filter((_, i) => i !== gapIdx));
  };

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

  const chartData = areas.map(area => ({ subject: area.title, score: area.alignmentScore, fullMark: 100 }));
  const SAGE_COLORS = ['#889689', '#A2B1A3', '#BCCABF', '#717D72', '#5A635B'];

  return (
    <div className="space-y-10 sm:space-y-14 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2 sm:px-0">
        <div>
          <h2 className="text-4xl sm:text-7xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.8] mb-4">
            {state.user?.name ? `HELLO, ${state.user.name.split(' ')[0].toUpperCase()}` : 'OVERVIEW'}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="w-12 h-[1.5px] bg-accent-sage/30"></div>
            <p className="text-text-sage/40 dark:text-stone-light/40 font-bold uppercase tracking-[0.4em] text-[10px]">Architectural Trajectory Protocol</p>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          <button onClick={() => setShowLogForm(!showLogForm)} className="bg-[#2E332E] dark:bg-stone-light dark:text-text-sage hover:scale-105 active:scale-95 text-white px-12 py-6 rounded-[32px] shadow-2xl transition-all font-black flex items-center space-x-4 text-[11px] uppercase tracking-[0.4em]">
             <MinimalIcon icon="edit" size={18} color="inherit" />
             <span>{showLogForm ? 'Close Auditor' : 'Establish Audit'}</span>
          </button>
        </div>
      </header>

      {showLogForm && <div className="px-4"><ArchitectureLogForm state={state} onSave={handleLogArchitecture} isSaving={isCalculating} /></div>}

      <div className="px-4"><CoherenceDisplay score={latestCoherence} lastAffirmation={state.areas[CategoryId.IMMEDIATE]?.affirmations.split('\n')[0]} user={state.user} onNavigate={onNavigate} /></div>

      {careerEntities.length > 0 && (
        <section className="px-4 space-y-10">
           <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-secondary-sage/20 pb-6 px-2">
              <div className="flex items-center space-x-6">
                 <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/30 uppercase tracking-[0.6em]">Empire Portfolio</h3>
                 <div className="h-6 w-[1px] bg-secondary-sage/30"></div>
                 <p className="text-[11px] font-black text-accent-sage uppercase tracking-[0.2em]">{activeEntity?.name} Calibration</p>
              </div>
              <div className="flex items-center space-x-2 bg-white/50 dark:bg-stone-dark/50 p-1.5 rounded-full border border-secondary-sage/30 backdrop-blur-sm overflow-x-auto scrollbar-hide max-w-full">
                 {careerEntities.map(e => (
                   <button key={e.id} onClick={() => setSelectedEntityId(e.id)} className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${selectedEntityId === e.id ? 'bg-accent-sage text-white shadow-md' : 'text-text-sage/40 hover:text-text-sage/70 dark:text-stone-light/40'}`}>
                      {e.name}
                   </button>
                 ))}
              </div>
           </div>
           {activeEntity && (
             <div className="bg-white dark:bg-stone-dark p-12 sm:p-24 rounded-[64px] border border-accent-sage/20 shadow-2xl overflow-hidden relative group transition-all duration-700">
                <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16 relative z-10">
                   <div className="space-y-10 max-w-md">
                      <div className="space-y-4">
                        <div className="bg-primary-sage dark:bg-white/5 border border-secondary-sage/20 px-6 py-2 rounded-full inline-block">
                           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-text-sage/40">{activeEntity.type} Asset</span>
                        </div>
                        <h3 className="text-5xl sm:text-8xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.8]">{activeEntity.name}</h3>
                      </div>
                      <button onClick={() => onNavigate(CategoryId.CAREER)} className="flex items-center space-x-4 text-[11px] font-black text-accent-sage hover:text-text-sage transition-all uppercase tracking-[0.4em] group/link border-b-2 border-accent-sage/10 pb-2 hover:border-accent-sage">
                        <span>Enter Strategic HUD</span>
                        <span className="transform group-hover/link:translate-x-2 transition-transform">→</span>
                      </button>
                   </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 flex-1 min-w-0 max-w-4xl">
                      {activeEntity.metrics.growthGoals.map(goal => (
                        <GrowthCard key={goal.id} gauge={goal} />
                      ))}
                   </div>
                </div>
             </div>
           )}
        </section>
      )}

      {(gaps.length > 0 || interventions.length > 0) && (
        <section className="px-4 space-y-12">
           <header className="flex flex-col items-center text-center space-y-3 mb-10">
              <div className="w-12 h-12 bg-white dark:bg-stone-dark rounded-2xl flex items-center justify-center shadow-lg border border-accent-coral/20">
                <MinimalIcon icon="target" size={24} color="text-accent-coral" />
              </div>
              <h3 className="text-xl sm:text-2xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-[0.1em]">Strategic Intervention Suite</h3>
              <p className="text-[10px] font-black text-accent-coral uppercase tracking-[0.4em] mt-1">Real-time architectural trajectory correction</p>
           </header>

           <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 sm:gap-20">
              {/* Vision Misalignment Audit Section */}
              <div className="space-y-12">
                 <div className="flex items-center space-x-4 px-6">
                    <div className="w-8 h-[1px] bg-text-sage/20 dark:bg-stone-light/10"></div>
                    <h4 className="text-[11px] font-black uppercase tracking-[0.6em] text-text-sage/30 dark:text-stone-light/20">Vision Misalignment Audit</h4>
                 </div>
                 {gaps.map((gap, i) => (
                   <div key={i} className={`bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[64px] border border-secondary-sage/30 shadow-sm relative overflow-hidden group hover:shadow-2xl transition-all animate-in slide-in-from-left-4 duration-500 ${gap.severity === 'high' ? 'ring-2 ring-accent-coral/30' : ''}`}>
                      <div className="absolute inset-0 bg-accent-coral/[0.01] dark:bg-accent-coral/[0.03] pointer-events-none"></div>
                      
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-10 relative z-10 text-center md:text-left">
                         <div className="p-8 bg-primary-sage/60 dark:bg-white/5 rounded-[32px] text-accent-sage group-hover:text-accent-coral transition-all shrink-0 shadow-inner flex items-center justify-center">
                           <MinimalIcon icon={state.areas[gap.areaId]?.icon || 'target'} size={40} color="inherit" />
                         </div>
                         <div className="space-y-8 flex-1 w-full">
                            <div className="space-y-3">
                               <span className="text-[9px] font-black uppercase tracking-[0.5em] text-text-sage/30 dark:text-stone-light/20">{gap.areaTitle.toUpperCase()} GAP</span>
                               <p className="text-xl sm:text-2xl font-black text-[#2E332E] dark:text-stone-light leading-tight tracking-tight">{gap.misalignment}</p>
                            </div>

                            <div className="pt-8 border-t border-secondary-sage/10 space-y-8">
                               <div className="space-y-3">
                                 <p className="text-[10px] font-black text-accent-coral uppercase tracking-[0.5em]">Architectural Fix:</p>
                                 <p className="text-lg text-text-sage/70 dark:text-stone-light/60 italic leading-relaxed font-medium">"{gap.correctiveAction}"</p>
                               </div>
                               
                               <div className="flex justify-center md:justify-start pt-4">
                                  <button 
                                    onClick={() => handleClearGap(i)}
                                    className="w-full sm:w-auto px-16 py-6 bg-accent-sage text-white rounded-full text-[12px] font-black uppercase tracking-[0.4em] transition-all shadow-xl shadow-accent-sage/30 active:scale-95 flex items-center justify-center gap-6 group/btn hover:brightness-110"
                                  >
                                    <MinimalIcon icon="check" size={18} color="text-white" />
                                    <span>ACKNOWLEDGE & SYNC</span>
                                  </button>
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>
                 ))}
              </div>

              {/* Breakthrough Strategic Protocols Section */}
              <div className="space-y-12">
                 <div className="flex items-center space-x-4 px-6">
                    <div className="w-8 h-[1px] bg-text-sage/20 dark:bg-stone-light/10"></div>
                    <h4 className="text-[11px] font-black uppercase tracking-[0.6em] text-text-sage/30 dark:text-stone-light/20">Breakthrough Strategic Protocols</h4>
                 </div>
                 {interventions.map((int, i) => (
                   <div key={int.itemId} className="bg-white dark:bg-stone-dark p-10 sm:p-14 rounded-[64px] border border-secondary-sage/30 shadow-sm group hover:shadow-2xl transition-all relative overflow-hidden animate-in slide-in-from-right-4 duration-500">
                      <div className="space-y-10 relative z-10 text-center md:text-left">
                         <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <span className="bg-accent-sage/10 text-accent-sage text-[9px] font-black px-6 py-2 rounded-full uppercase tracking-[0.3em] border border-accent-sage/10">{int.lens} Intervention</span>
                            <span className="text-[10px] font-black text-text-sage/30 dark:text-stone-light/20 uppercase tracking-[0.4em]">{int.areaTitle}</span>
                         </div>
                         
                         <p className="text-xl sm:text-2xl font-bold text-[#2E332E] dark:text-stone-light italic leading-relaxed tracking-tight px-4 md:px-0">"{int.insight}"</p>
                         
                         <div className="p-10 bg-primary-sage/40 dark:bg-black/30 rounded-[48px] border border-secondary-sage/20 space-y-8 shadow-inner">
                            <div className="space-y-3">
                               <p className="text-[10px] font-black text-accent-coral uppercase tracking-[0.5em]">Protocol Adjustment:</p>
                               <p className="text-lg font-medium text-text-sage/70 dark:text-stone-light/60 leading-relaxed italic">"{int.intervention}"</p>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-6 pt-4">
                               <button 
                                onClick={() => {
                                  onIntegrateIntervention?.(int.areaId, int.itemId, int.intervention);
                                  handleClearIntervention(int.itemId);
                                }}
                                className="flex-1 py-6 bg-accent-coral text-white text-[12px] font-black uppercase tracking-[0.4em] rounded-full hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-accent-coral/20"
                               >
                                 Integrate Protocol
                               </button>
                               <button 
                                 onClick={() => handleClearIntervention(int.itemId)}
                                 className="px-12 py-6 border-2 border-secondary-sage/40 text-[11px] font-black uppercase tracking-[0.3em] rounded-full text-text-sage/40 hover:text-text-sage transition-all"
                               >
                                 Dismiss
                               </button>
                            </div>
                         </div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 px-4">
        <div className="bg-white dark:bg-stone-dark p-12 sm:p-20 rounded-[64px] shadow-sm border border-secondary-sage/50 dark:border-white/5 transition-all hover:shadow-2xl">
          <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/30 mb-16 flex items-center uppercase tracking-[0.8em]">Trajectory Distribution</h3>
          <div className="h-[400px] sm:h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 60 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="subject" type="category" width={140} tick={{ fill: isDarkMode ? '#E5E7E5' : '#3A413A', fontSize: 11, fontWeight: 900 }} />
                <Tooltip cursor={{fill: isDarkMode ? '#FFF' : '#D1DCCF', fillOpacity: 0.05}} contentStyle={{ borderRadius: '40px', border: 'none', backgroundColor: isDarkMode ? '#2A2C2A' : '#F8F9F8', boxShadow: '0 32px 64px rgba(0,0,0,0.15)' }} />
                <Bar dataKey="score" radius={[0, 20, 20, 0]} barSize={28}>
                  {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={isDarkMode ? '#E5E7E5' : SAGE_COLORS[index % SAGE_COLORS.length]} fillOpacity={0.9} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white dark:bg-stone-dark p-12 sm:p-20 rounded-[64px] shadow-sm border border-secondary-sage/50 dark:border-white/5 transition-all hover:shadow-2xl">
          <h3 className="text-xs font-header font-black text-text-sage/30 dark:text-stone-light/30 mb-16 flex items-center uppercase tracking-[0.8em]">Subjective Alignment Web</h3>
          <div className="h-[400px] sm:h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                <PolarGrid stroke={isDarkMode ? "#3A413A" : "#D1DCCF"} strokeWidth={1} />
                <PolarAngleAxis dataKey="subject" tick={(props) => <text {...props} dy={4} fill={isDarkMode ? '#E5E7E5' : '#3A413A'} fontSize={10} fontWeight={900} textAnchor="middle" className="uppercase tracking-[0.2em]">{props.payload.value}</text>} />
                <Radar name="Alignment" dataKey="score" stroke={isDarkMode ? "#E5E7E5" : "#889689"} fill={isDarkMode ? "#E5E7E5" : "#889689"} fillOpacity={0.15} strokeWidth={5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
