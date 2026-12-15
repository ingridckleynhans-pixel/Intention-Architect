
import React, { useMemo } from 'react';
import { useAppStore } from '../store';
import { CategoryId, IntentionArea, ArchitectureLog, VagalState } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, AreaChart, Area } from 'recharts';
import MinimalIcon from './MinimalIcon';
import { getDeepBlueprintScan } from '../services/geminiService';
import { AI_ENABLED } from '../services/aiClient';
import { useState } from 'react';
import InfoTooltip from './InfoTooltip';

const LifeAudit: React.FC = () => {
    const store = useAppStore();
    const { areas, architectureLogs, activePersonaId } = store;
    const isDarkMode = store.darkMode;

    const visibleAreas = useMemo(() => Object.values(areas).filter(a => a.visible), [areas]);

    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState<any>(null);

    const handleBluePrintScan = async () => {
        setIsScanning(true);
        try {
            const result = await getDeepBlueprintScan(store);
            setScanResult(result);
        } catch (e) {
            console.error("Scan failed", e);
        } finally {
            setIsScanning(false);
        }
    };

    // 1. Calculate Momentum per Dimension
    const momentumData = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        return visibleAreas.map(area => {
            const dailyItems = area.items.filter(i => i.goalDate === 'Daily');
            const completedToday = dailyItems.filter(i => i.dailyCompletions?.includes(today)).length;
            const momentumScore = dailyItems.length > 0 ? (completedToday / dailyItems.length) * 100 : 100;

            return {
                subject: area.title,
                A: momentumScore,
                fullMark: 100,
            };
        });
    }, [visibleAreas]);

    // 2. Somatic Resonance (Ventral State Frequency)
    const somaticData = useMemo(() => {
        const last7Logs = architectureLogs.slice(-7);
        const ventralCount = last7Logs.filter(l => l.emotionalState.vagalState === 'ventral').length;
        const sympatheticCount = last7Logs.filter(l => l.emotionalState.vagalState === 'sympathetic').length;
        const dorsalCount = last7Logs.filter(l => l.emotionalState.vagalState === 'dorsal').length;

        return [
            { name: 'Safe (Ventral)', value: ventralCount, color: '#1E293B' },
            { name: 'Mobilized (Sympath)', value: sympatheticCount, color: '#EB5E55' },
            { name: 'Shutdown (Dorsal)', value: dorsalCount, color: '#64748B' },
        ];
    }, [architectureLogs]);

    // 3. System Health Score (7-Day Avg)
    const healthScore = useMemo(() => {
        if (architectureLogs.length === 0) return 0;
        const last7 = architectureLogs.slice(-7);
        const sum = last7.reduce((acc, log) => acc + log.coherenceScore, 0);
        return Math.round(sum / last7.length);
    }, [architectureLogs]);

    // 4. Identity Gap Analysis (Simple Mock logic for UI, real logic would use Gemini)
    const auditInsights = useMemo(() => {
        const laggingArea = [...visibleAreas].sort((a, b) => (a.alignmentScore || 0) - (b.alignmentScore || 0))[0];
        const leadingArea = [...visibleAreas].sort((a, b) => (b.alignmentScore || 0) - (a.alignmentScore || 0))[0];

        return {
            leading: leadingArea?.title || 'None',
            lagging: laggingArea?.title || 'None',
            prescription: laggingArea ? `Focus 20% more kinetic energy on ${laggingArea.title} to restore system equilibrium.` : 'System is in peak alignment.'
        };
    }, [visibleAreas]);

    return (
        <div className="max-w-6xl mx-auto space-y-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">

            {/* HEADER / MASTER SCORE */}
            <section className="relative pt-12">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[400px] bg-accent-sage/5 rounded-full blur-[120px] pointer-events-none"></div>
                <div className="text-center space-y-6 relative z-10">
                    <h2 className="text-[12px] font-black uppercase tracking-[0.8em] text-accent-sage/60">System-Wide Life Audit</h2>
                    <div className="flex flex-col items-center">
                        <span className="text-[160px] font-header font-black text-text-sage dark:text-stone-light tracking-tighter leading-none">{healthScore}</span>
                        <span className="text-[14px] font-black uppercase tracking-[0.4em] text-text-sage/40 -mt-4">Cumulative Coherence Index</span>
                    </div>
                    <div className="flex items-center justify-center gap-6 mt-12">
                        <div className="px-10 py-4 bg-white dark:bg-stone-dark rounded-full border border-secondary-sage/30 shadow-sm">
                            <p className="text-[9px] font-black text-text-sage/30 uppercase tracking-widest mb-1">Audit Mode</p>
                            <p className="text-[11px] font-black text-text-sage dark:text-stone-light uppercase tracking-widest">7-Day Trajectory</p>
                        </div>
                        <div className="px-10 py-4 bg-accent-sage/10 rounded-full border border-accent-sage/20 shadow-sm border-dashed">
                            <p className="text-[9px] font-black text-accent-sage uppercase tracking-widest mb-1">Status</p>
                            <p className="text-[11px] font-black text-accent-sage uppercase tracking-widest">{healthScore > 80 ? 'Peak Flow' : 'Self-Correction Required'}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CORE ANALYSIS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

                {/* Momentum Radar */}
                <div className="bg-white dark:bg-stone-dark p-12 sm:p-20 rounded-[80px] border border-secondary-sage/30 shadow-xl relative overflow-hidden group">
                    <div className="absolute inset-0 blueprint-grid opacity-[0.02] pointer-events-none"></div>
                    <div className="flex items-center gap-4 mb-16">
                        <h3 className="text-[11px] font-black uppercase tracking-[0.6em] text-text-sage/20 underline decoration-accent-sage/30 underline-offset-8">Momentum Distribution</h3>
                        <InfoTooltip content="This radar graph visualizes your consistency across all active dimensions over the past 7 days. Ideally, your momentum should be symmetrical to avoid system imbalance." />
                    </div>
                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={momentumData}>
                                <PolarGrid stroke="#47556940" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#3A413A60', fontSize: 10, fontWeight: 900 }} />
                                <Radar
                                    name="Momentum"
                                    dataKey="A"
                                    stroke="#475569"
                                    fill="#475569"
                                    fillOpacity={0.15}
                                    strokeWidth={3}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Somatic Resource Hub */}
                <div className="bg-white dark:bg-stone-dark p-12 sm:p-20 rounded-[80px] border border-secondary-sage/30 shadow-xl space-y-16">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.6em] text-text-sage/20 underline decoration-accent-sage/30 underline-offset-8">Somatic Resilience</h3>
                            <InfoTooltip content="Tracks how long your nervous system remained in a Safe/Ventral state. Frequent shifts into Mobilization or Shutdown drain your manifesting capacity." />
                        </div>
                        <div className="p-3 bg-primary-sage dark:bg-white/5 rounded-2xl"><MinimalIcon icon="gratitude" size={24} color="text-accent-sage" /></div>
                    </div>

                    <div className="space-y-12">
                        {somaticData.map((item) => (
                            <div key={item.name} className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-text-sage/60">{item.name}</span>
                                    <span className="text-[14px] font-black text-text-sage dark:text-stone-light">{Math.round((item.value / 7) * 100)}%</span>
                                </div>
                                <div className="h-2 w-full bg-secondary-sage/10 rounded-full overflow-hidden">
                                    <div className="h-full transition-all duration-1000" style={{ width: `${(item.value / 7) * 100}%`, backgroundColor: item.color }}></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-10 bg-primary-sage/40 dark:bg-black/20 rounded-[40px] border border-secondary-sage/20 italic text-[13px] text-text-sage/60 leading-relaxed font-medium">
                        "Your nervous system is the container for your ambition. High Sympathetic activation without recovery leads to blueprint degradation."
                    </div>
                </div>
            </div>

            {/* STRATEGIC PRESCRIPTION */}
            <section className="bg-text-sage dark:bg-stone-light rounded-[80px] p-12 sm:p-24 text-white dark:text-text-sage shadow-2xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 transform scale-150 rotate-12">
                    <MinimalIcon icon="rocket" size={240} color="text-white" />
                </div>
                <div className="max-w-3xl space-y-12 relative z-10">
                    <div className="space-y-4">
                        <h3 className="text-[11px] font-black uppercase tracking-[1em] opacity-40">Identity Audit Report</h3>
                        <h4 className="text-4xl sm:text-6xl font-header font-black leading-none tracking-tighter">
                            Acknowledge the Gap.<br />Execute the Pivot.
                        </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                        <div className="space-y-4 border-l-2 border-white/20 pl-8">
                            <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Primary Lead</p>
                            <p className="text-2xl font-black uppercase tracking-tight">{auditInsights.leading}</p>
                            <p className="text-xs opacity-60 italic">Dimension of maximum manifesting power this cycle.</p>
                        </div>
                        <div className="space-y-4 border-l-2 border-white/20 pl-8">
                            <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Shadow Area</p>
                            <p className="text-2xl font-black uppercase tracking-tight">{auditInsights.lagging}</p>
                            <p className="text-xs opacity-60 italic">Identity leakage detected. Energy is dissipating here.</p>
                        </div>
                    </div>

                    <div className="pt-12 border-t border-white/10 flex flex-col sm:flex-row items-center gap-10">
                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                            <MinimalIcon icon="bolt" size={32} color="text-white" />
                        </div>
                        <p className="text-lg sm:text-xl font-medium leading-relaxed italic opacity-80">
                            "{auditInsights.prescription}"
                        </p>
                    </div>
                </div>
            </section>

            {/* QUARTERLY HORIZON (needs AI) */}
            {AI_ENABLED && <section className="pb-32 text-center">
                <button
                    onClick={handleBluePrintScan}
                    disabled={isScanning}
                    className={`px-16 py-8 bg-white dark:bg-stone-dark border-2 border-accent-gold/40 text-accent-gold rounded-full text-[13px] font-black uppercase tracking-[0.6em] shadow-xl hover:scale-105 transition-all ${isScanning ? 'opacity-50 animate-pulse' : ''}`}
                >
                    {isScanning ? 'SCANNING IDENTITY...' : 'Initiate Deep Blueprint Scan'}
                </button>
                <p className="text-[9px] font-black text-text-sage/20 uppercase tracking-widest mt-8">AI-Synthesized Identity Reconnaissance</p>
            </section>}

            {/* SCAN RESULT MODAL */}
            {scanResult && (
                <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 sm:p-12 animate-in fade-in duration-500">
                    <div className="absolute inset-0 bg-stone-dark/95 backdrop-blur-2xl" onClick={() => setScanResult(null)}></div>
                    <div className="relative w-full max-w-5xl bg-white dark:bg-stone-dark rounded-[64px] shadow-[0_0_100px_rgba(212,175,55,0.2)] border border-accent-gold/20 flex flex-col max-h-[90vh] overflow-hidden">
                        <header className="p-12 border-b border-accent-gold/10 flex items-center justify-between shrink-0">
                            <div className="space-y-2">
                                <h2 className="text-3xl font-header font-black text-text-sage dark:text-stone-light uppercase tracking-tighter">Identity Reconnaissance</h2>
                                <p className="text-[10px] font-black text-accent-gold uppercase tracking-[0.4em]">Subconscious Reality Extraction</p>
                            </div>
                            <button onClick={() => setScanResult(null)} className="p-4 rounded-full bg-primary-sage dark:bg-white/5 text-text-sage/40 hover:text-accent-coral transition-all">
                                <MinimalIcon icon="close" size={24} />
                            </button>
                        </header>

                        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                                <div className="space-y-12">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <p className="text-[9px] font-black text-accent-gold uppercase tracking-[0.4em]">01. Actual Trajectory</p>
                                            <InfoTooltip content="Where your current habits and emotional presence are actually leading you, regardless of your stated goals." />
                                        </div>
                                        <p className="text-2xl font-medium leading-relaxed italic opacity-80">"{scanResult.trajectory}"</p>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <p className="text-[9px] font-black text-accent-coral uppercase tracking-[0.4em]">02. System Bottleneck</p>
                                            <InfoTooltip content="The primary friction point or limiting belief that is currently preventing a quantum leap in your architecture." />
                                        </div>
                                        <p className="text-2xl font-medium leading-relaxed italic opacity-80">"{scanResult.bottleneck}"</p>
                                    </div>
                                </div>
                                <div className="space-y-12">
                                    <div className="space-y-4">
                                        <p className="text-[9px] font-black text-accent-sage uppercase tracking-[0.4em]">03. Quantum Portal</p>
                                        <p className="text-2xl font-medium leading-relaxed italic opacity-80">"{scanResult.portal}"</p>
                                    </div>
                                    <div className="space-y-6">
                                        <p className="text-[9px] font-black text-text-sage/40 uppercase tracking-[0.4em]">04. Future-Self Alignment</p>
                                        <div className="flex items-baseline gap-4">
                                            <span className="text-8xl font-black text-accent-gold">{scanResult.alignment}%</span>
                                        </div>
                                        <div className="h-4 w-full bg-secondary-sage/10 rounded-full overflow-hidden">
                                            <div className="h-full bg-accent-gold shadow-[0_0_20px_rgba(212,175,55,0.5)]" style={{ width: `${scanResult.alignment}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-20 p-12 bg-primary-sage/30 dark:bg-white/5 rounded-[48px] border border-accent-gold/10">
                                <p className="text-[9px] font-black text-accent-gold uppercase tracking-[0.5em] mb-6 underline">Architect Summary</p>
                                <p className="text-xl font-medium leading-[1.8] opacity-90">{scanResult.summary}</p>
                            </div>
                        </div>

                        <footer className="p-12 border-t border-accent-gold/10 flex justify-center shrink-0">
                            <button onClick={() => setScanResult(null)} className="px-12 py-5 bg-text-sage text-white rounded-full text-[11px] font-black uppercase tracking-[0.4em]">Acknowledge & Sync Blueprint</button>
                        </footer>
                    </div>
                </div>
            )}

        </div>
    );
};

export default LifeAudit;
