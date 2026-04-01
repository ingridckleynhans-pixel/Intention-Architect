
import React from 'react';
import { SOMATIC_RESOURCES } from '../constants';
import { VagalState } from '../types';
import MinimalIcon from './MinimalIcon';

interface SomaticHUDProps {
    vagalState: VagalState;
}

const SomaticHUD: React.FC<SomaticHUDProps> = ({ vagalState = 'ventral' }) => {
    const resources = SOMATIC_RESOURCES[vagalState] || SOMATIC_RESOURCES.ventral;

    const stateConfig = {
        ventral: {
            label: 'Safe & Social',
            color: 'slate',
            bg: 'bg-brand-slate',
            border: 'border-white/20',
            text: 'text-white dark:text-stone-light',
            description: 'System is regulated. Optimal for deep architectural work and expansion.'
        },
        sympathetic: {
            label: 'Fight or Flight',
            color: 'coral',
            bg: 'bg-brand-coral',
            border: 'border-brand-coral/20',
            text: 'text-white dark:text-white',
            description: 'System is mobilized. High friction detect. Deploy offloading protocols.'
        },
        dorsal: {
            label: 'Freeze or Shut-down',
            color: 'slate',
            bg: 'bg-brand-slate dark:bg-black/40',
            border: 'border-brand-slate/20',
            text: 'text-stone-light dark:text-stone-light/70',
            description: 'System is immobilized. Connection severed. Focus on grounding and safety.'
        }
    }[vagalState] || {
        label: 'Calibrating...',
        color: 'slate',
        bg: 'bg-slate-500',
        border: 'border-slate-500/20',
        text: 'text-slate-600 dark:text-slate-400',
        description: 'System state initialization in progress.'
    };

    return (
        <section className="bg-white dark:bg-stone-dark rounded-[32px] border border-secondary-sage/20 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-700">
            <div className="flex flex-col lg:flex-row">
                {/* Status Bar */}
                <div className={`lg:w-80 p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden ${stateConfig.bg}`}>
                    <div className="absolute inset-0 blueprint-grid opacity-10"></div>
                    <div className="relative z-10 space-y-4 sm:space-y-6">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] opacity-60">Somatic Baseline</h3>
                        <div className="space-y-2">
                            <p className="text-2xl sm:text-3xl font-header font-black uppercase tracking-tighter leading-none">{stateConfig.label}</p>
                            <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Nervous System Status</p>
                        </div>
                    </div>
                    <div className="relative z-10 pt-8 sm:pt-12">
                        <p className="text-xs font-medium leading-relaxed opacity-90 italic">"{stateConfig.description}"</p>
                    </div>
                </div>

                {/* Resources */}
                <div className="flex-1 p-8 sm:p-10 space-y-8">
                    <header className="flex items-center justify-between">
                        <h4 className={`text-[10px] font-black uppercase tracking-[0.4em] ${stateConfig.text}`}>Recommended Regulation Protocols</h4>
                        <div className="h-[1px] flex-1 bg-secondary-sage/10 ml-8"></div>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {resources.map((res, i) => (
                            <div key={i} className="group p-6 rounded-[24px] bg-primary-sage/20 dark:bg-white/5 border border-secondary-sage/10 hover:border-secondary-sage/40 transition-all cursor-default relative overflow-hidden">
                                <div className="relative z-10 space-y-4">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-2xl bg-white dark:bg-stone-dark shadow-sm">
                                            <MinimalIcon icon={res.icon as any} size={16} color={stateConfig.text} />
                                        </div>
                                        <div>
                                            <h5 className="text-[11px] font-black uppercase tracking-widest text-text-sage dark:text-stone-light">{res.title}</h5>
                                            <span className="text-[8px] font-bold text-accent-sage uppercase tracking-wider">{res.benefit}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs font-medium text-text-sage/60 dark:text-stone-light/40 leading-relaxed pl-1">{res.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <footer className="pt-8 border-t border-secondary-sage/10">
                        <p className="text-[9px] font-black text-text-sage/30 uppercase tracking-[0.3em]">Based on Polyvagal Theory & Somatic Experiencing</p>
                    </footer>
                </div>
            </div>
        </section>
    );
};

export default SomaticHUD;
