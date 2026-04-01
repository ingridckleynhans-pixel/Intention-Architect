
import React, { useMemo } from 'react';
import { useAppStore } from '../store';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import MinimalIcon from './MinimalIcon';
import InfoTooltip from './InfoTooltip';

const TemporalAnalytics: React.FC = () => {
    const store = useAppStore();
    const logs = store.architectureLogs;
    const areas = Object.values(store.areas).filter(a => a.visible);

    // 1. 7-Day Vagal State Trend
    const vagalData = useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
        });

        return last7Days.map(date => {
            const dayLogs = logs.filter(l => l.date.startsWith(date));
            if (dayLogs.length === 0) return { date, state: 'neutral', val: 0 };

            // Get the most frequent state or latest
            const state = dayLogs[dayLogs.length - 1].emotionalState.vagalState || 'ventral';
            const score = dayLogs.reduce((acc, l) => acc + l.coherenceScore, 0) / dayLogs.length;
            return { date, state, score };
        });
    }, [logs]);

    // 2. Coherence Velocity
    const velocityData = useMemo(() => {
        return logs.slice(-20).map((l, i) => ({
            index: i,
            score: l.coherenceScore,
            date: new Date(l.date).toLocaleDateString()
        }));
    }, [logs]);

    // 3. Dimensional Consistency
    const consistencyData = useMemo(() => {
        return areas.map(area => {
            const completions = area.items.reduce((acc, item) => acc + (item.dailyCompletions?.length || 0), 0);
            return {
                subject: area.title,
                completions,
                fullMark: 100
            };
        });
    }, [areas]);

    const getStateColor = (state: string) => {
        switch (state) {
            case 'ventral': return '#1E293B'; // SE Slate
            case 'sympathetic': return '#EB5E55'; // SE Coral
            case 'dorsal': return '#64748B'; // Muted Slate
            default: return '#A2B1A3'; // Sage
        }
    };

    return (
        <div className="space-y-12 animate-in fade-in duration-1000 max-w-7xl mx-auto px-4 pt-12">
            <div className="text-center space-y-6 max-w-4xl mx-auto mb-16">
                <h3 className="text-5xl sm:text-7xl font-header font-black text-[#2E332E] dark:text-stone-light uppercase tracking-tighter leading-[0.9]">
                    Temporal<br />Intelligence
                </h3>
                <p className="text-[12px] font-black text-accent-gold uppercase tracking-[0.6em] opacity-70">Kinetic Pattern Analysis</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                {/* Vagal State Heatmap */}
                <div className="bg-white dark:bg-stone-dark p-6 sm:p-10 rounded-[32px] border border-secondary-sage/10 shadow-sm space-y-8">
                    <header className="flex justify-between items-center">
                        <div className="space-y-1">
                            <div className="flex items-center gap-4">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/30">Nervous System Rhythm</h4>
                                <InfoTooltip content="Historical view of your primary somatic state. Frequent Ventral (Safe) states are the foundation of quantum jumps in productivity." />
                            </div>
                            <p className="text-lg font-black text-text-sage dark:text-stone-light uppercase tracking-widest">7-Day Vagal Balance</p>
                        </div>
                        <div className="p-4 bg-primary-sage dark:bg-white/5 rounded-2xl">
                            <MinimalIcon icon="gratitude" size={24} color="text-accent-sage" />
                        </div>
                    </header>

                    <div className="flex justify-between items-center gap-4 py-8">
                        {vagalData.map((day, i) => (
                            <div key={i} className="flex flex-col items-center space-y-4 flex-1">
                                <div
                                    className="w-full aspect-square rounded-[24px] shadow-inner transition-all hover:scale-110 cursor-help"
                                    style={{ backgroundColor: day.state === 'neutral' ? 'transparent' : getStateColor(day.state), opacity: day.state === 'neutral' ? 0.05 : 0.8 }}
                                    title={`${day.date}: ${day.state.toUpperCase()}`}
                                />
                                <span className="text-[8px] font-black opacity-20 uppercase tracking-widest">
                                    {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-center gap-8 pt-4 border-t border-secondary-sage/5">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#1E293B]" />
                            <span className="text-[8px] font-black text-text-sage/40 uppercase tracking-widest">Ventral</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#EB5E55]" />
                            <span className="text-[8px] font-black text-text-sage/40 uppercase tracking-widest">Sympathetic</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-[#64748B]" />
                            <span className="text-[8px] font-black text-text-sage/40 uppercase tracking-widest">Dorsal</span>
                        </div>
                    </div>
                </div>

                {/* Coherence Velocity */}
                <div className="bg-white dark:bg-stone-dark p-6 sm:p-10 rounded-[32px] border border-secondary-sage/10 shadow-sm space-y-8">
                    <header className="flex justify-between items-center">
                        <div className="space-y-1">
                            <div className="flex items-center gap-4">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-text-sage/30">Alignment Stability</h4>
                                <InfoTooltip content="Measures the rate of change in your coherence. High velocity with low volatility indicates a stable, integrated lifestyle transition." />
                            </div>
                            <p className="text-lg font-black text-text-sage dark:text-stone-light uppercase tracking-widest">Coherence Velocity</p>
                        </div>
                        <div className="p-4 bg-primary-sage dark:bg-white/5 rounded-2xl">
                            <MinimalIcon icon="bolt" size={24} color="text-accent-gold" />
                        </div>
                    </header>

                    <div className="h-64 w-full pt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={velocityData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(136,150,137,0.1)" />
                                <Tooltip
                                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', padding: '16px' }}
                                    itemStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="score"
                                    stroke="#475569"
                                    strokeWidth={4}
                                    dot={{ r: 6, fill: '#475569', strokeWidth: 2, stroke: '#fff' }}
                                    activeDot={{ r: 10, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Dimensional Pulse */}
                <div className="lg:col-span-2 bg-white dark:bg-stone-dark p-8 sm:p-12 rounded-[32px] border border-secondary-sage/10 shadow-sm space-y-8">
                    <header className="text-center space-y-4">
                        <div className="flex items-center justify-center gap-4">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.6em] text-text-sage/30">Action Volume Overview</h4>
                            <InfoTooltip content="Cumulative proof across all architectural dimensions. Visualizes where your physical activity is most concentrated over time." />
                        </div>
                        <p className="text-2xl font-black text-text-sage dark:text-stone-light uppercase tracking-[0.2em]">Dimensional Pulse</p>
                    </header>

                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={consistencyData} layout="vertical" margin={{ left: 40, right: 40 }}>
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="subject"
                                    type="category"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', fill: '#475569' }}
                                    width={120}
                                />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', padding: '16px' }}
                                />
                                <Bar dataKey="completions" radius={[0, 20, 20, 0]} barSize={40}>
                                    {consistencyData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#475569' : '#EB5E55'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TemporalAnalytics;
